import { Request, Response } from "express";
import { get } from "lodash";
import * as response from '../responses'
import { getJsDate, slugify } from "../utils/utils";
import { createAuditLog } from "../service/audit-log.service";
import { createReview, findAndUpdateReview, findReview, findReviews } from "../service/review.service";
import { findStoreSetting } from "../service/store-setting.service";
import { findStore } from "../service/store.service";
import { findCarts } from "../service/cart.service";

const parseReviewFilters = (query: any) => {
    const { minAmount, maxAmount, transaction, parent, fee, applied, student, minDateCreated, maxDateCreated } = query; 

    const filters: any = {}; 

    // if (name) {
    //     filters.name = { $regex: name, $options: "i" }; 
    // } 

    if (applied) {
        filters.applied = applied
    } 

    if (transaction) {
        filters.transaction = transaction
    } 

    if (parent) {
        filters.parent = parent
    } 

    if (fee) {
        filters.fee = fee
    } 

    if (student) {
        filters.student = student
    } 
        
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
        filters.createdAt = { $gte: (getJsDate(minDateCreated)) }; 
    }

    if (maxDateCreated && !minDateCreated) {
        filters.createdAt = { $lte: getJsDate(maxDateCreated) }; 
    }

    if (minDateCreated && maxDateCreated) {
        filters.createdAt = { $gte: getJsDate(minDateCreated), $lte: getJsDate(maxDateCreated) };
    }
  
    return filters

}

export async function createReviewHandler (req: Request, res: Response) {
    const body = req.body
    const store = await findStore({subdomain: req.storeSubdomain})

    if(!store) {
        return response.notFound(res, {message: 'store not found'})
    }

    const storeSettings = await findStoreSetting({store: store._id})

    // get carts with the current id that are checked out with this item as a parent item in the list of items
    const carts = await findCarts({
        clientId: body.clientId,
        checkoutStatus: 'checked_out',
        'items.parentItem': {$in: body.item}
    }, 0, 0, '')


    const review = await createReview({ 
        ...body, 
        ...{
            store: req.currentStore?._id,
            verifiedBuyer: body.source === 'store-front' && carts.total > 0,
            published: storeSettings?.reviews?.autoPublish
        }
    })

    return response.created(res, review)
}

export const getReviewsHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;

        const filters = parseReviewFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; // results per page
        const page = +queryObject.page || 1; // Page 
        let expand = queryObject.expand || null

        if(expand && expand.includes(',')) {
            expand = expand.split(',')
        }
        
        const reviews = await findReviews({deleted: false, store: req.currentStore?._id}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: reviews.total,
            reviews: reviews.data
        }

        return response.ok(res, responseObject)        
    } catch (error:any) {
        return response.error(res, error)
    }
}

export async function getReviewHandler (req: Request, res: Response) {
    const reviewId = get(req, 'params.reviewId');
    const queryObject: any = req.query;
    let expand = queryObject.expand || null

    if(expand && expand.includes(',')) {
        expand = expand.split(',')
    }
    const review = await findReview({ _id: reviewId, deleted: false}, expand);
    if(!review) {
        return response.notFound(res, { message: `review was not found` })
    } 
    return response.ok(res, review)
}

export async function updateReviewHandler (req: Request, res: Response) {
    const reviewId = get(req, 'params.reviewId');
    const userId = get(req, 'user._id');
    const updateQuery = req.body
    const review = await findReview({ _id: reviewId }, '');
    if (!review) {
        return response.notFound(res, { message: `review not found` })
    }

    const updated = await findAndUpdateReview({ _id: reviewId }, updateQuery, {new: true});
    
    // await createAuditLog({
    //     actionType: 'update',
    //     description: `update review ${review.name}`,
    //     actor: userId,
    //     item: reviewId,
    //     requestPayload: {...req.params, ...updateQuery},
    //     responseObject: {message: 'review updated successfully', review: updated}
    // })
    return response.ok(res, {message: 'review updated successfully', review: updated});
}

export async function deleteReviewHandler (req: Request, res: Response) {
    const reviewId = get(req, 'params.reviewId');
    const userId = get(req, 'user._id');

    const review = await findReview({ _id: reviewId }, '');
    if (!review) {
        return response.notFound(res, { message: `review not found` })
    }

    await findAndUpdateReview({ _id: reviewId }, {deleted: true}, {new: true});
    // await createAuditLog({
    //     actionType: 'delete',
    //     description: `delete review ${review.name}`,
    //     actor: userId,
    //     item: reviewId,
    //     requestPayload: req.params,

    // })
    return response.ok(res, {message: 'review deleted successfully'});
}