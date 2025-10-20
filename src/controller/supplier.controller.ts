import { Request, Response } from "express";
import { get } from "lodash";
import * as response from '../responses'
import { getJsDate, slugify } from "../utils/utils";
import { createAuditLog } from "../service/audit-log.service";
import { createSupplier, findAndUpdateSupplier, findSupplier, findSuppliers } from "../service/supplier.service";

const parseSupplierFilters = (query: any) => {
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

export async function createSupplierHandler (req: Request, res: Response) {
    const userId = get(req, 'user._id')
    const body = req.body

    const post = await createSupplier({ ...body, ...{createdBy: userId, slug: slugify(body.name), store: req.currentStore?._id} })
    // return res.send(post)
    await createAuditLog({
        actionType: 'create',
        description: `created supplier ${body.name}`,
        actor: userId,
        item: post._id,
        requestPayload: body,
        responseObject: post
    })
    return response.created(res, post)
}

export const getSuppliersHandler = async (req: Request, res: Response) => {
    try {
        const queryObject: any = req.query;

        const filters = parseSupplierFilters(queryObject)
        const resPerPage = +queryObject.perPage || 25; // results per page
        const page = +queryObject.page || 1; // Page 
        let expand = queryObject.expand || null

        if(expand && expand.includes(',')) {
            expand = expand.split(',')
        }
        
        const suppliers = await findSuppliers({deleted: false, store: req.currentStore?._id}, resPerPage, page, expand)

        const responseObject = {
            page,
            perPage: resPerPage,
            total: suppliers.total,
            suppliers: suppliers.data
        }

        return response.ok(res, responseObject)        
    } catch (error:any) {
        return response.error(res, error)
    }
}

export async function getSupplierHandler (req: Request, res: Response) {
    const supplierId = get(req, 'params.supplierId');
    const queryObject: any = req.query;
    let expand = queryObject.expand || null

    if(expand && expand.includes(',')) {
        expand = expand.split(',')
    }
    const supplier = await findSupplier({ _id: supplierId, deleted: false}, expand);
    if(!supplier) {
        return response.notFound(res, { message: `supplier was not found` })
    } 
    return response.ok(res, supplier)
}

export async function updateSupplierHandler (req: Request, res: Response) {
    const supplierId = get(req, 'params.supplierId');
    const userId = get(req, 'user._id');
    const updateQuery = req.body
    const supplier = await findSupplier({ _id: supplierId }, '');
    if (!supplier) {
        return response.notFound(res, { message: `supplier not found` })
    }

    const updated = await findAndUpdateSupplier({ _id: supplierId }, updateQuery, {new: true});
    
    await createAuditLog({
        actionType: 'update',
        description: `update supplier ${supplier.name}`,
        actor: userId,
        item: supplierId,
        requestPayload: {...req.params, ...updateQuery},
        responseObject: {message: 'supplier updated successfully', supplier: updated}
    })
    return response.ok(res, {message: 'supplier updated successfully', supplier: updated});
}

export async function deleteSupplierHandler (req: Request, res: Response) {
    const supplierId = get(req, 'params.supplierId');
    const userId = get(req, 'user._id');

    const supplier = await findSupplier({ _id: supplierId }, '');
    if (!supplier) {
        return response.notFound(res, { message: `supplier not found` })
    }

    await findAndUpdateSupplier({ _id: supplierId }, {deleted: true}, {new: true});
    await createAuditLog({
        actionType: 'delete',
        description: `delete supplier ${supplier.name}`,
        actor: userId,
        item: supplierId,
        requestPayload: req.params,

    })
    return response.ok(res, {message: 'supplier deleted successfully'});
}