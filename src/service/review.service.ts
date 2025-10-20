import { DocumentDefinition, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';
import Review, { ReviewDocument } from '../model/review.model';

export async function createReview (input: DocumentDefinition<ReviewDocument>) {
    return Review.create(input)
}

export async function findReviews(
    query: FilterQuery<ReviewDocument>,
    perPage: number,
    page: number,
    expand?: string,
    options: QueryOptions = { lean: true }
) {
    // return Review.find(query, {}, options).populate(expand)

    const total = await Review.find().countDocuments()
    const reviews = await Review.find(query, {}, options).populate(expand)
        .sort({ 'createdAt' : -1 })
        .skip((perPage * page) - perPage)
        .limit(perPage)

    return {
        total,
        data: reviews
    }
}

export async function findReview(
    query: FilterQuery<ReviewDocument>,
    expand?: string,
    options: QueryOptions = { lean: true }
) {
    return Review.findOne(query, {}, options).populate(expand)
}

export async function findAndUpdateReview(
    query: FilterQuery<ReviewDocument>,
    update: UpdateQuery<ReviewDocument>,
    options: QueryOptions
) {
    return Review.findOneAndUpdate(query, update, options)
}

export async function deleteReview(
    query: FilterQuery<ReviewDocument>
) {
    return Review.deleteOne(query)
}