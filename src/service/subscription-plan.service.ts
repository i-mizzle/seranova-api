import { FilterQuery, QueryOptions, UpdateQuery } from "mongoose";
import SubscriptionPlan, { SubscriptionPlanDocument } from "../model/subscription-plan.model"; 

export const createSubscriptionPlan = async (
    input: SubscriptionPlanDocument
) => {
    try {
        const setting = await SubscriptionPlan.create(input)

        return setting
    } catch (error: any) {
        throw new Error(error)
    }
}

export async function findSubscriptionPlans(
    query: FilterQuery<SubscriptionPlanDocument>,
    perPage: number,
    page: number,
    expand?: string,
    options: QueryOptions = { lean: true }
) {
    // return Role.find(query, {}, options).populate(expand)

    const total = await SubscriptionPlan.find().countDocuments()
    const plans = await SubscriptionPlan.find(query, {}, options).populate(expand)
        .sort({ 'price' : 1 })
        .skip((perPage * page) - perPage)
        .limit(perPage)

    return {
        total,
        data: plans
    }
}

export async function findSubscriptionPlan(
    query: FilterQuery<SubscriptionPlanDocument>,
    options: QueryOptions = { lean: true }
) {
    try {
        const plan = await SubscriptionPlan.findOne(query, {}, options)
        
        return plan
    } catch (error: any) {
        throw new Error(error)

    }
}

export async function findAndUpdateSubscriptionPlan(
    query: FilterQuery<SubscriptionPlanDocument>,
    update: UpdateQuery<SubscriptionPlanDocument>,
    options: QueryOptions
) {

    try {
        return SubscriptionPlan.findOneAndUpdate(query, update, options)
    } catch (error: any) {
        return {
            error: true,
            errorType: 'error',
            data: JSON.parse(error.error).message
        } 
    }
}