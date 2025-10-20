import { DocumentDefinition, FilterQuery, QueryOptions, UpdateQuery } from "mongoose";
import Subscription, { SubscriptionDocument } from "../model/subscription.model"; 

export const createSubscription = async (
    input: DocumentDefinition<SubscriptionDocument>
) => {
    try {
        const subscription = await Subscription.create(input)

        return subscription
    } catch (error: any) {
        throw new Error(error)
    }
}

export async function findSubscription(
    query: FilterQuery<SubscriptionDocument>,
    expand?: string | string[],
    options: QueryOptions = { lean: true }
) {
    try {
        const subscription = await Subscription.findOne(query, {}, options).populate(expand)
        
        return subscription
    } catch (error: any) {
        throw new Error(error)

    }
}

export async function findSubscriptions(
    query: FilterQuery<SubscriptionDocument>,
    perPage: number,
    page: number,
    expand?: string,
    options: QueryOptions = { lean: true }
) {
    // return Role.find(query, {}, options).populate(expand)

    const total = await Subscription.find().countDocuments()
    const subscriptions = await Subscription.find(query, {}, options).populate(expand)
        .sort({ 'price' : 1 })
        .skip((perPage * page) - perPage)
        .limit(perPage)

    return {
        total,
        data: subscriptions
    }
}


export async function findAndUpdateSubscription(
    query: FilterQuery<SubscriptionDocument>,
    update: UpdateQuery<SubscriptionDocument>,
    options: QueryOptions
) {

    try {
        return Subscription.findOneAndUpdate(query, update, options)
    } catch (error: any) {
        return {
            error: true,
            errorType: 'error',
            data: JSON.parse(error.error).message
        } 
    }
}