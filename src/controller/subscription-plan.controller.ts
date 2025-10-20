import { Request, Response } from "express";
import { get, omit } from "lodash";
import * as response from "../responses/index";
import log from "../logger";
import { createSubscriptionPlan, findAndUpdateSubscriptionPlan, findSubscriptionPlan, findSubscriptionPlans } from "../service/subscription-plan.service";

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

export const createSubscriptionPlanHandler = async (req: Request, res: Response) => {
    try {
        const userId = get(req, 'user._id')
        const input = req.body
        
        const plan = await createSubscriptionPlan({...input, createdBy: userId})

        return response.created(res, plan)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const getSubscriptionPlansHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;

        const filters = parsePlanFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; // results per page
        const page = +queryObject.page || 1; // Page 
        let expand = queryObject.expand || null

        if(expand && expand.includes(',')) {
            expand = expand.split(',')
        }
        
        const roles = await findSubscriptionPlans({...filters, active: true}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: roles.total,
            plans: roles.data
        }

        return response.ok(res, responseObject)        
    } catch (error:any) {
        return response.error(res, error)
    }
}

export const findSubscriptionPlanHandler = async (req: Request, res: Response) => {
    try {
        const planId = req.params.subscriptionPlanId;
        const plan = await findSubscriptionPlan({_id: planId})

        if(!plan) {
            return response.notFound(res, {message: 'subscription plan not found'})
        }

        return response.ok(res, plan)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const updateSubscriptionPlanHandler = async (req: Request, res: Response) => {
    try {
        const planId = req.params.subscriptionPlanId;
        const plan = await findSubscriptionPlan({_id: planId})

        if(!plan) {
            return response.notFound(res, {message: 'subscription plan not found'})
        }

        const update = req.body

        const updated = await findAndUpdateSubscriptionPlan({_id: plan._id}, update, {new: true})

        return response.ok(res, {message: 'subscription plan updated successfully', plan: updated})
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}