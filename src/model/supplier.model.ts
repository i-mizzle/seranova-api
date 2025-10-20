import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import config from 'config';
import { StoreDocument } from './store.model';
// import { ConfirmationCodeDocument } from './confirmation-code.model';
// import { AffiliateMarkupDocument } from './affiliate-markup.model';
// import { NairaWalletDocument } from './naira-wallet.model';
// import { RoleDocument } from './role.model';

export interface SupplierDocument extends mongoose.Document {
    email: string;
    username: string;
    name: string;
    phone: string;
    store?: StoreDocument['_id']
    idNumber?:string,
    permissions: string[];
    password: string;
    passwordChanged: boolean;
    userType: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const SupplierSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true
        },
        phone: {
            type: String,
            required: true,
            unique: true
        },
        store:{
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Store',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        items: {
            
        }
    },
    { timestamps: true }
);

SupplierSchema.pre('save', async function (next: mongoose.HookNextFunction) {
    let user = this as SupplierDocument
    
    // return if a password is not provided for the user
    if(!user.password) {
        return
    }
    // Only hash the password if it's modified or new
    if(!user.isModified('password')) return next();
    
    const salt = await bcrypt.genSalt(parseInt(config.get('saltWorkFactor')));
    const hash = await bcrypt.hashSync(user.password, salt);
    
    user.password = hash
});

const Supplier = mongoose.model<SupplierDocument>('Supplier', SupplierSchema)

export default Supplier;