import { Request, Response } from "express";
import { get, omit } from "lodash";
import * as response from "../responses/index";
import log from "../logger";
import { createSubscription, findAndUpdateSubscription, findSubscription, findSubscriptions } from "../service/subscription.service";
import { addDays } from "../utils/utils";
import { findStore } from "../service/store.service";
import { findSubscriptionPlan } from "../service/subscription-plan.service";
import moment from "moment";

const parsePlanFilters = (query: any) => {
    const { minAmount, maxAmount, minDateCreated, maxDateCreated } = query; 

    const filters: any = {}; 
  
    if (minAmount && !maxAmount) {
        filters.amount = { $gte: minAmount }; 
    }

    if (maxAmount && !minAmount) {
        filters.amount = { $lte: maxAmount }; 
    }

    if (minAmount && maxAmount) {
        filters.createdAt = { $gte: minAmount, $lte: maxAmount };
    }

    if (minDateCreated && !maxDateCreated) {
        filters.createdAt = { $gte: minDateCreated }; 
    }

    if (maxDateCreated && !minDateCreated) {
        filters.createdAt = { $lte: maxDateCreated }; 
    }

    if (minDateCreated && maxDateCreated) {
        filters.createdAt = { $gte: minDateCreated, $lte: maxDateCreated };
    }
  
    return filters
}

export const createSubscriptionHandler = async (req: Request, res: Response) => {
    try {
        const userId = get(req, 'user._id')
        const input = req.body

        // find and deactivate any previously active plans for the stor
        const activeSubscriptions = await findSubscriptions({store: req.body.store, active: true}, 0, 0)
        if(activeSubscriptions.data.length > 0) {
            await Promise.all(activeSubscriptions.data.map(async (sub, subIndex) => {
                await findAndUpdateSubscription({_id: sub._id}, {active: false}, {new: true})
            }))
        }
        
        const plan = await createSubscription({
            ...input, 
            createdBy: userId, 
            expiryDate: addDays(input.days, new Date()), 
            active: true
        })

        return response.created(res, plan)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const downgradeSubscriptionHandler = async (req: Request, res: Response) => {
    try {
        const userId = get(req, 'user._id')
        const input = req.body

        const currentSubscription = await findSubscription({store: req.currentStore._id, active: true}, 'subscriptionPlan')
        const newPlan = await findSubscriptionPlan({_id: req.params.plan})

        if(!newPlan){
            return response.notFound(res, {message: 'new plan not found'})
        }

        if(currentSubscription && currentSubscription.subscriptionPlan.price < newPlan.price) {
            return response.badRequest(res, {message: `your store cannot be downgraded to the ${newPlan.name} plan`})
        }

        // find and deactivate any previously active plans for the stor
        const activeSubscriptions = await findSubscriptions({store: req.currentStore._id, active: true}, 0, 0)
        if(activeSubscriptions.data.length > 0) {
            await Promise.all(activeSubscriptions.data.map(async (sub, subIndex) => {
                await findAndUpdateSubscription({_id: sub._id}, {active: false}, {new: true})
            }))
        }

        // get the remaining days of the plan
        const today = moment() 
        const currentPlanExpiry = moment(currentSubscription?.expiryDate)
        const remainingDays = currentPlanExpiry.diff(today, 'days'); 
        const sub = await createSubscription({
            subscriptionPlan: newPlan._id,
            store: req.currentStore._id,
            createdBy: userId, 
            expiryDate: addDays(remainingDays, new Date()), 
            active: true
        })

        const newSub = await findSubscription({_id: sub._id}, 'subscriptionPlan')

        return response.created(res, newSub)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const getSubscriptionsHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;

        const filters = parsePlanFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; // results per page
        const page = +queryObject.page || 1; // Page 
        let expand = queryObject.expand || null

        if(expand && expand.includes(',')) {
            expand = expand.split(',')
        }
        
        const subscriptions = await findSubscriptions({...filters, active: true}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: subscriptions.total,
            subscriptions: subscriptions.data
        }

        return response.ok(res, responseObject)        
    } catch (error:any) {
        return response.error(res, error)
    }
}

export const findActiveStoreSubscriptionHandler = async (req: Request, res: Response) => {
    try {
        console.log('subdomain: -> ', req.storeSubdomain)
        const store = await findStore({subdomain: req.storeSubdomain})
        if(!store){
            return response.notFound(res, {message: 'current store not found'})
        }
        const sub = await findSubscription({store: store._id, active: true}, 'subscriptionPlan')

        if(!sub) {
            return response.notFound(res, {message: 'subscription not found for this store'})
        }

        return response.ok(res, sub)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const findSubscriptionHandler = async (req: Request, res: Response) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const sub = await findSubscription({_id: subscriptionId})

        if(!sub) {
            return response.notFound(res, {message: 'subscription not found'})
        }

        return response.ok(res, sub)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const updateSubscriptionPlanHandler = async (req: Request, res: Response) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const sub = await findSubscription({_id: subscriptionId})

        if(!sub) {
            return response.notFound(res, {message: 'subscription not found'})
        }

        const update = req.body

        const updated = await findAndUpdateSubscription({_id: sub._id}, update, {new: true})

        return response.ok(res, {message: 'subscription updated successfully', plan: updated})
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}