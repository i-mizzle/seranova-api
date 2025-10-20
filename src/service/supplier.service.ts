import { DocumentDefinition, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';
import Supplier, { SupplierDocument } from '../model/supplier.model';

export async function createSupplier (input: DocumentDefinition<SupplierDocument>) {
    return Supplier.create(input)
}

export async function findSuppliers (
    query: FilterQuery<SupplierDocument>,
    perPage: number,
    page: number,
    options: QueryOptions = { lean: true },
    expand?: string,
) {
    const total = await Supplier.find(query, {}, options).countDocuments()
    let suppliers = null
    if(perPage===0&&page===0){
        suppliers = await Supplier.find(query, {}, options).populate(expand)
    } else {
        suppliers = await Supplier.find(query, {}, options).populate(expand)
            .sort({ 'createdAt' : -1 })
            .skip((perPage * page) - perPage)
            .limit(perPage);
    }

    return {
        total,
        data: suppliers 
    }
}

export async function findSupplier (
    query: FilterQuery<SupplierDocument>,
    expand?: string,
    options: QueryOptions = { lean: true }
) {
    return Supplier.findOne(query, {}, options).populate(expand)
}

export async function findAndUpdateSupplier (
    query: FilterQuery<SupplierDocument>,
    update: UpdateQuery<SupplierDocument>,
    options: QueryOptions
) {
    return Supplier.findOneAndUpdate(query, update, options)
}

// export async function deleteSupplier(
//     query: FilterQuery<SupplierDocument>
// ) {
//     return Supplier.deleteOne(query)
// }

