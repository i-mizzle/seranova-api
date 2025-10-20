import { Request, Response } from "express";
import { get, omit } from "lodash";
import * as response from "../responses/index";
import log from "../logger";
import { createStore, findAndUpdateStore, findStore, findStores } from "../service/store.service";
import { findAllUsers, findAndUpdateUser, findUser } from "../service/user.service";
import { sendEmailJob } from "../queues/email.queue";
import { addDays, addMinutesToDate, generateCode } from "../utils/utils";
import config from 'config';
import { createConfirmationCode } from "../service/confirmation-code.service";
import { nanoid } from "nanoid";
import { findRole, findRoles } from "../service/role.service";
import { createSubscription } from "../service/subscription.service";
import { findSubscriptionPlan } from "../service/subscription-plan.service";
import { createTransaction } from "../service/transaction.service";
import { initiateTransaction } from "../service/integrations/paystack.service";
import { findStoreSetting } from "../service/store-setting.service";
import { findItems } from "../service/item.service";
import { findMenus } from "../service/menu.service";
import { findOrders } from "../service/order.service";
import { findPromotions } from "../service/promotion.service";
import { findSuppliers } from "../service/supplier.service";
import { findCategories } from "../service/category.service";
import { sendQrCodeJob } from "../queues/qrcode.queue";

const tokenTtl = config.get('resetTokenTtl') as number

export const createStoreHandler = async (req: Request, res: Response) => {
    try {
        const input = req.body
        const store = await createStore(input)
        const creator = await findUser({_id: store.createdBy})

        const subscriptionPlan = await findSubscriptionPlan({_id: input.subscriptionPlan})
        if(!subscriptionPlan) {
            return response.notFound(res, {message: 'subscription plan not found'})
        }

        if(creator) {
            const code = nanoid(45)
            const confirmationCode = await createConfirmationCode({
                code: code,
                type: 'email-confirmation',
                expiry: addMinutesToDate(new Date(), tokenTtl)
            })
            let userStores = creator.stores || []
            const role = await findRole({slug: 'store-owner'})
            userStores.push({
                store: store._id,
                roles: [role && role._id]
            })
            
            await findAndUpdateUser({_id: creator._id}, {
                stores: userStores,
                confirmationCode: confirmationCode._id
            }, {new: true})

            sendEmailJob({
                action: 'email-confirmation-notification',
                data: {
                    mailTo: creator.email,
                    firstName: creator.name.split(' ')[0],
                    activationCode: code,
                    subdomain: input.subdomain   
                }
            })
        }

        sendQrCodeJob({
            storeId: store._id.toString(),
            data: {
                storeFrontUrl: `https://${store.subdomain}.elevana.cloud/storefront`,
                priceCardUrl: `https://${store.subdomain}.elevana.cloud/prices`
            }
        })

        if(subscriptionPlan.price > 0) {
            const transactionReference = generateCode(18, false)
            const transactionProcessor = 'paystack'
    
            // CREATE TRANSACTION FIRST
            const newTransaction = await createTransaction({
                transactionReference,
                createdBy: creator?._id,
                subscriptionPlan: subscriptionPlan._id,
                amount: subscriptionPlan?.price,
                processor: transactionProcessor,
                channel: 'web',
                store: store._id
            })
    
            const input = {
                reference: newTransaction.transactionReference,
                amount: newTransaction.amount, //order!.amount,
                email: creator!.email,
                callbackUrl: req.body.callbackUrl
            }
    
            const purchaseObject = await initiateTransaction(input) as { data: any }
            console.log('payment init data -> ', purchaseObject)
            return response.created(res, purchaseObject.data.data)
        } else {
            // Create subscription for the store
            await createSubscription({
                store: store._id,
                subscriptionPlan: input.subscriptionPlan,
                expiryDate: addDays(30, new Date()),
                active: true
            })
            return response.created(res, store)
        }

    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const validateSubdomainHandler = async (req: Request, res: Response) => {
    try {
        const subdomain = req.params.subdomain;
        const store = await findStore({subdomain: subdomain.toLowerCase()})

        return response.ok(res, {available: store ? false : true})

    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const getCurrentStoreHandler = async (req: Request, res: Response) => {
    try {
        const subdomain = req.storeSubdomain;
        const store = await findStore({subdomain: subdomain})

        if(!store) {
            return response.notFound(res, {message: 'Store not found'})
        }

        const storeSubscription = req.storeSubscription

        // if(!storeSubscription?.active || !storeSubscription.subscriptionPlan.features?.includes('e-commerce-support')){
        //     delete store.storeFront
        // }


        return response.ok(res, store)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const getStoreDetailsHandler = async (req: Request, res: Response) => {
    try {
        const storeId = req.params.storeId;
        const store = await findStore({_id: storeId})

        if(!store) {
            return response.notFound(res, {message: 'Store not found'})
        }

        return response.ok(res, store)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const getStoresHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;
        // const filters = parseOrderFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; 
        const page = +queryObject.page || 1; 
        let expand = queryObject.expand || null

        const stores = await findStores({}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: stores.total,
            stores: stores.stores
        }

        return response.ok(res, responseObject)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const generateStoreQrCodesHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;
        // const filters = parseOrderFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; 
        const page = +queryObject.page || 1; 
        let expand = queryObject.expand || null

        const stores = await findStores({}, resPerPage, page, expand)

        stores.stores.forEach(store => {
            sendQrCodeJob({
                storeId: store._id.toString(),
                data: {
                    storeFrontUrl: `https://${store.subdomain}.elevana.cloud/storefront`,
                    priceCardUrl: `https://${store.subdomain}.elevana.cloud/prices`
                }
            })
        })

        const responseObject = {
            page,
            perPage: resPerPage,
            total: stores.total,
            stores: stores.stores
        }

        return response.ok(res, responseObject)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export async function updateStoreHandler (req: Request, res: Response) {
    try {
        const storeId = req.params.storeId;
        const store = await findStore({_id: storeId})
        const update = req.body

        if(!store) {
            return response.notFound(res, {message: 'Store not found'})
        }
        const updatedStore = await findAndUpdateStore({ _id: storeId }, update, { new: true })
        return response.ok(res, updatedStore)
    } catch (error: any) {
        log.error(error)
        return response.error(res, error)
    }
}

export const storeSetupCompletionHandler = async (req: Request, res: Response) => {
    try { 
        const userId = get(req, 'user._id')
        const storeId = req.currentStore?._id;

        const user = await findUser({_id: userId})
        if(!user){
            return response.notFound(res, {message: 'user not found'})
        }
        
        const actions = {
            setupTaxes: false,
            setupReceivingAccounts: false,
            setupPosDevices: false,
            createSaleItems: false,
            createPriceCards: false,
            createItemCategories: false,
            makeSale: false,
            createUserRoles: false,
            onboardUsers: false,
            setupPromotion: false,
            setupSupplier: false
        }

        // taxes
        const storeSettings = await findStoreSetting({store: storeId})
        if(storeSettings){
            actions.setupTaxes = storeSettings?.taxes.enabled 
            actions.setupReceivingAccounts = storeSettings?.receivingAccounts.enabled && storeSettings?.receivingAccounts?.accounts?.length > 0
            actions.setupPosDevices = storeSettings?.posDevices.enabled && storeSettings?.posDevices?.devices?.length > 0
        }
                
        // create item categories
        const itemCategories = await findCategories({store: storeId}, 1, 1, '')
        actions.createItemCategories = itemCategories.total > 0

        // create sale items
        const saleItems = await findItems({store: storeId}, 1, 1)
        actions.createSaleItems = saleItems.total > 0

        // create price cards
        const priceCards = await findMenus({store: storeId}, 1, 1, '')
        actions.createPriceCards = priceCards.total > 0

        // make a sale
        const orders = await findOrders({store: storeId}, 1, 1, '')
        actions.makeSale = orders.total > 0

        // create user roles and users (check plan first)
        const roles = await findRoles({store: storeId}, 1, 1)
        actions.createUserRoles = roles.total > 0

        // create users (check plan first)
        const users = await findAllUsers({store: storeId}, 2, 1)
        actions.onboardUsers = users.total > 1

        // create a promotion
        const promos = await findPromotions({store: storeId}, 1, 1)
        actions.setupPromotion = promos.total > 0

        // Setup a supplier
        const suppliers = await findSuppliers({store: storeId}, 1, 1)
        actions.setupSupplier = suppliers.total > 0

        return response.ok(res, actions)        
    } catch (error:any) {
        return response.error(res, error)
    }
}