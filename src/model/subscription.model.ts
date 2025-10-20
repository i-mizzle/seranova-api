import mongoose from 'mongoose';
// import bcrypt from 'bcrypt';
// import config from 'config';
import { SubscriptionPlanDocument } from './subscription-plan.model';
import { TransactionDocument } from './transaction.model';
import { UserDocument } from './user.model';
import { StoreDocument } from './store.model';

export interface SubscriptionDocument extends mongoose.Document {
    store: StoreDocument['_id'];
    subscriptionPlan: SubscriptionPlanDocument['_id']
    active?: boolean
    transaction?: TransactionDocument['_id']
    authorization?: any
    expiryDate: Date;
    createdBy?: UserDocument['_id']
    createdAt?: Date;
    updatedAt?: Date;
}

const SubscriptionSchema = new mongoose.Schema(
    {
        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store'
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        subscriptionPlan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'SubscriptionPlan',
            required: true
        },
        active: {
            type: Boolean,
            default: false
        },
        transaction: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Transaction'
        },
        expiryDate: {
            type: Date,
            required: true
        },
        authorization: {}
    },
    { timestamps: true }
);

const Subscription = mongoose.model<SubscriptionDocument>('Subscription', SubscriptionSchema);

export default Subscription;