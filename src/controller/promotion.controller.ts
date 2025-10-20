import { Request, Response } from "express";
import { get } from "lodash";
import * as response from '../responses'
import { getJsDate, slugify } from "../utils/utils";
import { createAuditLog } from "../service/audit-log.service";
import { createPromotion, findAndUpdatePromotion, findPromotion, findPromotions } from "../service/promotion.service";

const parsePromotionFilters = (query: any) => {
    const { minDateCreated, maxDateCreated } = query; 

    const filters: any = {}; 

    // if (name) {
    //     filters.name = { $regex: name, $options: "i" }; 
    // } 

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

export async function createPromotionHandler (req: Request, res: Response) {
    const userId = get(req, 'user._id')
    const body = req.body

    const post = await createPromotion({ ...body, ...{createdBy: userId, slug: slugify(body.name), store: req.currentStore?._id} })
    // return res.send(post)
    await createAuditLog({
        actionType: 'create',
        description: `created promotion ${body.name}`,
        actor: userId,
        item: post._id,
        requestPayload: body,
        responseObject: post
    })
    return response.created(res, post)
}

export const getPromotionsHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;

        const filters = parsePromotionFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; // results per page
        const page = +queryObject.page || 1; // Page 
        let expand = queryObject.expand || null

        if(expand && expand.includes(',')) {
            expand = expand.split(',')
        }
        
        const promotions = await findPromotions({deleted: false, store: req.currentStore?._id}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: promotions.total,
            promotions: promotions.data
        }

        return response.ok(res, responseObject)        
    } catch (error:any) {
        return response.error(res, error)
    }
}

export async function getPromotionHandler (req: Request, res: Response) {
    const promotionId = get(req, 'params.promotionId');
    const queryObject: any = req.query;
    let expand = queryObject.expand || null

    if(expand && expand.includes(',')) {
        expand = expand.split(',')
    }
    const promotion = await findPromotion({ _id: promotionId, deleted: false}, expand);
    if(!promotion) {
        return response.notFound(res, { message: `promotion was not found` })
    } 
    return response.ok(res, promotion)
}

export async function updatePromotionHandler (req: Request, res: Response) {
    const promotionId = get(req, 'params.promotionId');
    const userId = get(req, 'user._id');
    const updateQuery = req.body
    const promotion = await findPromotion({ _id: promotionId }, '');
    if (!promotion) {
        return response.notFound(res, { message: `promotion not found` })
    }

    const updated = await findAndUpdatePromotion({ _id: promotionId }, updateQuery, {new: true});
    
    await createAuditLog({
        actionType: 'update',
        description: `update promotion ${promotion.name}`,
        actor: userId,
        item: promotionId,
        requestPayload: {...req.params, ...updateQuery},
        responseObject: {message: 'promotion updated successfully', promotion: updated}
    })
    return response.ok(res, {message: 'promotion updated successfully', promotion: updated});
}

export async function deletePromotionHandler (req: Request, res: Response) {
    const promotionId = get(req, 'params.promotionId');
    const userId = get(req, 'user._id');

    const promotion = await findPromotion({ _id: promotionId }, '');
    if (!promotion) {
        return response.notFound(res, { message: `promotion not found` })
    }

    await findAndUpdatePromotion({ _id: promotionId }, {deleted: true}, {new: true});
    await createAuditLog({
        actionType: 'delete',
        description: `delete promotion ${promotion.name}`,
        actor: userId,
        item: promotionId,
        requestPayload: req.params,

    })
    return response.ok(res, {message: 'promotion deleted successfully'});
}