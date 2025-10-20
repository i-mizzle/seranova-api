import { 
    Express,
    Request,
    Response 
} from 'express';
import { deleteDataItemHandler, exportDataToCsvHandler, pullDataHandler, pullSingleDataItemHandler, pushDataHandler, updateDataItemHandler } from './controller/store-data.controller';
import { requiresUser, validateRequest } from './middleware';
import requiresAdministrator from './middleware/requiresAdministrator';
import { changePasswordSchema, createUserSchema, createUserSessionSchema, getUserDetailsSchema } from './schema/user.schema';
import { adminUpdateUserHandler, changePasswordHandler, confirmEmailHandler, createUserHandler, deleteUserHandler, getAllUsersHandler, getUserDetailsHandler, getUserProfileHandler, resendEmailConfirmationHandler, resetUserPassword, updateUserHandler } from './controller/user.controller';
import { createStoreSchema, getStoreSchema } from './schema/store.schema';
import { createStoreHandler, generateStoreQrCodesHandler, getCurrentStoreHandler, getStoreDetailsHandler, getStoresHandler, storeSetupCompletionHandler, updateStoreHandler, validateSubdomainHandler } from './controller/store.controller';
import { createUserSessionHandler, invalidateUserSessionHandler } from './controller/session.controller';
import requiresPermissions from './middleware/requiresPermissions';
import { rejectForbiddenUserFields } from './middleware/rejectForbiddenUserFields';
import { exportReportPDF, statsHandler } from './controller/stats.controller';
import { createUpdateStoreSettingHandler, findStoreSettingHandler } from './controller/store-setting.controller';
import { upload } from './service/integrations/cloudinary.service';
import { newFileHandler, newFilesHandler } from './controller/file.controller';
import { createItemHandler, deleteItemHandler, getItemHandler, getItemsHandler } from './controller/item.controller';
import { updateItemHandler } from './controller/item-variant.controller';
import { createCategoryHandler, deleteCategoryHandler, getCategoriesHandler } from './controller/category.controller';
import { createMenuHandler, deleteMenuHandler, getCurrentStorePublicMenuHandler, getMenuHandler, getMenusHandler, getPublicMenuHandler, updateMenuHandler } from './controller/menu.controller';
import { createMenuSchema } from './schema/menu.schema';
import { getItemStockHistoryHandler, updateItemInventoryHandler } from './controller/inventory.controller';
import { createOrderSchema } from './schema/order.schema';
import { addToOrderHandler, createOrderHandler, deleteOrderHandler, getOrderHandler, getOrdersByStoreHandler, getOrdersHandler, removeFromOrderHandler, updateOrderHandler } from './controller/order.controller';
import { exportTransactionsToCsvHandler, getAllTransactionsHandler } from './controller/transaction.controller';
import { initializePaymentHandler, receivePaymentHandler, verifyTransactionHandler } from './controller/payments.controller';
import { createEnquirySchema } from './schema/enquiry.schema';
import { createEnquiryHandler, getEnquiriesHandler } from './controller/enquiry.controller';
import { deductFromCartHandler, getCartsHandler, getClientCartHandler, sendToCartHandler } from './controller/cart.controller';
import { checkoutCartSchema, deductFromCartSchema, sendToCartSchema } from './schema/cart.schema';
import { checkoutHandler } from './controller/checkout.controller';
import { confirmationSchema, resendConfirmationSchema } from './schema/confirmation-code.schema';
import { getPermissionsHandler } from './controller/permission.controller';
import { createRoleHandler, getRoleHandler, getRolesHandler, updateRoleHandler } from './controller/role.controller';
import { createSubscriptionPlanSchema, getSubscriptionPlanSchema } from './schema/subscription-plan.schema';
import { createSubscriptionPlanHandler, findSubscriptionPlanHandler, getSubscriptionPlansHandler, updateSubscriptionPlanHandler } from './controller/subscription-plan.controller';
import { createSubscriptionSchema } from './schema/subscription.schema';
import { createSubscriptionHandler, downgradeSubscriptionHandler, findActiveStoreSubscriptionHandler, getSubscriptionsHandler } from './controller/subscription.controller';
import requiresFeatureSubscription from './middleware/requiresFeatureSubscription';
import { createPromotionHandler, deletePromotionHandler, getPromotionHandler, getPromotionsHandler, updatePromotionHandler } from './controller/promotion.controller';
import { createSupplierHandler, deleteSupplierHandler, getSupplierHandler, getSuppliersHandler, updateSupplierHandler } from './controller/supplier.controller';
import { createReviewHandler } from './controller/review.controller';


export default function(app: Express) {
    app.get('/ping', (req: Request, res: Response) => res.sendStatus(200))

    app.get("/utilities/store-setup-progress",
        requiresUser,
        storeSetupCompletionHandler
    )
    
        // Confirm email
    app.post('/onboarding/email-confirmation/resend', 
        validateRequest(resendConfirmationSchema), 
        resendEmailConfirmationHandler
    )

    // Confirm email
    app.post('/onboarding/email-confirmation', 
        validateRequest(confirmationSchema),
        confirmEmailHandler
    )

    app.get('/validate-subdomain/:subdomain', 
        validateSubdomainHandler
    )

    app.post('/reset-password/:user', 
        requiresUser,
        requiresAdministrator,
        resetUserPassword
    )

    app.post('/store-data/push', 
        requiresUser,
        requiresAdministrator,
        pushDataHandler
    )

    app.get('/store-data/pull/:storeId/:documentType', 
        requiresUser,
        requiresAdministrator,
        pullDataHandler
    )

    app.get('/store-data/pull/:storeId/:documentType/:itemId', 
        requiresUser,
        requiresAdministrator,
        pullSingleDataItemHandler
    )

    app.delete('/store-data/delete/:storeId/:itemId', 
        requiresUser,
        requiresAdministrator,
        deleteDataItemHandler
    )

    app.patch('/store-data/update/:storeId/:itemId', 
        requiresUser,
        requiresAdministrator,
        updateDataItemHandler
    )

    app.patch('/store-data/update/multiple/:storeId/:itemId', 
        requiresUser,
        requiresAdministrator,
        updateDataItemHandler
    )

    app.get('/store-data/export/csv/:storeId/:documentType', 
        requiresUser,
        requiresAdministrator,
        exportDataToCsvHandler
    )

    app.post('/auth/create-user', 
        // checkUserType,
        validateRequest(createUserSchema), 
        createUserHandler
    )

    app.post('/store', 
        // requiresUser,
        // requiresAdministrator,
        validateRequest(createStoreSchema), 
        createStoreHandler
    )

    app.get('/stores', 
        requiresAdministrator,
        requiresPermissions(['*', 'stores.*', 'stores.read']),
        getStoresHandler
    )

    app.get('/stores/qr-codes/generate', 
        requiresAdministrator,
        requiresPermissions(['*', 'stores.*', 'stores.create']),
        generateStoreQrCodesHandler
    )

    app.get('/store', 
        getCurrentStoreHandler
    )

    app.get('/store/:storeId', 
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['can_manage_store']),
        validateRequest(getStoreSchema), 
        getStoreDetailsHandler
    )

    app.patch('/store/:storeId', 
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['can_manage_store']),
        validateRequest(getStoreSchema), 
        updateStoreHandler
    )

    app.post('/settings', 
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.settings.*', 'store.settings.update']),
        createUpdateStoreSettingHandler
    )

    app.get('/settings', 
        // requiresUser,
        // requiresAdministrator,
        // // requiresPermissions(['can_manage_store']),
        // validateRequest(getStoreSchema), 
        findStoreSettingHandler
    )

    // Login
    app.post('/auth/sessions', 
        validateRequest(createUserSessionSchema), 
        createUserSessionHandler
    )

//     // Get user sessions
//     app.get('/auth/sessions', 
//         requiresUser, 
//         getUserSessionsHandler
//     )

    // logout
    app.delete('/auth/sessions', 
        requiresUser, 
        invalidateUserSessionHandler
    )

    // confi

//     // Get user sessions
//     app.get('/user/sessions', 
//         requiresUser, 
//         getUserSessionsHandler
//     )

//     // Get user profile
    app.get('/user/profile', 
        requiresUser, 
        getUserProfileHandler
    )

    // Update user profile
    app.patch('/user/profile', 
        requiresUser, 
        rejectForbiddenUserFields, 
        updateUserHandler
    )

    // Update user profile
    app.patch('/user/profile/:userId', 
        requiresUser, 
        requiresPermissions(['*', 'store.*', 'store.users.*', 'store.users.update']),
        validateRequest(getUserDetailsSchema),
        adminUpdateUserHandler
    )

//  Get all users 
    app.post('/users/create-user', 
        // checkUserType,
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.users.*', 'store.users.create']),
        validateRequest(createUserSchema), 
        createUserHandler
    )

    app.get('/users/all', 
        requiresUser, 
        requiresPermissions(['*', 'store.*', 'store.users.*', 'store.users.read']),
        getAllUsersHandler
    )

//  Get user account details by admin
    app.get('/users/profile/:userId', 
        requiresUser, 
        requiresPermissions(['*', 'store.*', 'store.users.*', 'store.users.read']),
        validateRequest(getUserDetailsSchema),
        getUserDetailsHandler
    )

//     Delete user account
    app.delete('/users/delete/:userId', 
        requiresUser, 
        requiresAdministrator,
        requiresPermissions(['can_manage_users']),
        validateRequest(getUserDetailsSchema),
        deleteUserHandler
    )

//     app.post('/auth/password-reset/request', 
//         validateRequest(resetRequestSchema),
//         requestPasswordResetHandler
//     )

//     app.post('/auth/password-reset', 
//         validateRequest(resetPasswordSchema),
//         resetPasswordHandler
//     )

    app.post('/user/change-password', 
        requiresUser,
        validateRequest(changePasswordSchema),
        changePasswordHandler
    )

    app.get('/dashboard/stats', 
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.stats.read']),
        statsHandler
    )

    app.get('/dashboard/stats/export/pdf', 
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.stats.read']),
        exportReportPDF
    )

    // Categories
    // create category
    app.post('/categories',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.item-categories.*', 'store.item-categories.create']),
        createCategoryHandler
    )
    // get all categories
    app.get('/categories/:storeId',
        // requiresUser,
        // requiresAdministrator,
        // requiresPermissions(['can_manage_items']),
        getCategoriesHandler
    )
    // get all categories
    app.delete('/categories/:categoryId',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['can_manage_items']),
        deleteCategoryHandler
    )
    // Items
    // create item
    app.post('/items',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.create']),
        // validateRequest(createItemSchema),
        createItemHandler
    )
    
    // fetch items
    app.get('/items',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.read']),
        getItemsHandler
    )

    // fetch item details
    app.get('/items/:itemId/:storeId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.read']),
        getItemHandler
    )

    // update items
    app.patch('/items/:itemId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.update']),
        updateItemHandler
    )

    // delete items
    app.delete('/items/:itemId',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.delete']),
        deleteItemHandler
    )

    // Enquiry
    // create enquiry
    app.post('/enquiries/:storeId',
        validateRequest(createEnquirySchema),
        createEnquiryHandler
    )

    // fetch menus
    app.get('/enquiries',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['can_manage_enquiries']),
        getEnquiriesHandler
    )

    // SHOPPING CARTS
    
    // fetch store shopping carts
    app.get('/shopping-carts/:storeId',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['can_manage_shopping_carts']),
        getCartsHandler
    )
    
    // fetch store shopping carts
    app.get('/shopping-carts/:storeId/:clientId',
        getClientCartHandler
    )
    
    // send item to shopping cart
    app.post('/shopping-carts/add/:storeId',
        validateRequest(sendToCartSchema),
        sendToCartHandler
    )
    
    // send item to shopping cart
    app.post('/shopping-carts/deduct/:storeId',
        validateRequest(deductFromCartSchema),
        deductFromCartHandler
    )

    // checkout shopping carts
    app.post('/shopping-carts/:cartId/checkout',
        validateRequest(checkoutCartSchema),
        checkoutHandler
    )

    // Menus
    // create menu
    app.post('/menus',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.items.*', 'store.items.delete']),
        validateRequest(createMenuSchema),
        createMenuHandler
    )
    
    // fetch store public menu
    app.get('/menus/public/:storeId',
        requiresAdministrator,
        requiresPermissions(['*', 'menus.*', 'menus.read']),
        getPublicMenuHandler
    )

    // fetch store public menu
    app.get('/public-menu',
        getCurrentStorePublicMenuHandler
    )
    
    // fetch menus
    app.get('/menus',
        requiresUser,
        getMenusHandler
    )

    // fetch menu details
    app.get('/menus/:menuId',
        requiresUser,
        getMenuHandler
    )

    // update menu
    app.patch('/menus/:menuId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.pice-cards.*', 'store.price-cards.update']),
        updateMenuHandler
    )

    // delete menu
    app.delete('/menus/:menuId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.pice-cards.*', 'store.price-cards.delete']),
        deleteMenuHandler
    )
    
    /**
     * ORDERS
     */

    // create order
    app.post('/orders',
        requiresUser,
        // requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.create']),
        validateRequest(createOrderSchema),
        createOrderHandler
    )
    
    // fetch orders
    app.get('/orders',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.read']),
        getOrdersByStoreHandler
    )
    
    // fetch orders
    app.get('/orders',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.read']),
        getOrdersHandler
    )

    // fetch order details
    app.get('/orders/details/:orderId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.read']),
        getOrderHandler
    )

    // add to order
    app.patch('/orders/:orderId/add-item',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.update']),
        addToOrderHandler
    )

    // remove from order
    app.patch('/orders/:orderId/remove-item',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.update']),
        removeFromOrderHandler
    )

    // update order
    app.patch('/orders/:orderId',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.update']),
        updateOrderHandler
    )

    // delete order
    app.delete('/orders/:orderId',
        requiresUser,
        requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.delete']),
        deleteOrderHandler
    )

    /**
     * INVENTORY
     */

    // fetch item stock history
    app.get('/inventory/:itemId/stock-history',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.delete']),
        getItemStockHistoryHandler
    )

    // update item stock
    app.post('/inventory/:itemId/stock',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.orders.*', 'store.orders.delete']),
        updateItemInventoryHandler
    )

    /**
     * TRANSACTIONS
     */
    app.post('/transactions',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.transactions.*', 'store.transactions.create']),
        receivePaymentHandler
    )

    app.get('/transactions/export/csv',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.transactions.*', 'store.transactions.export']),
        exportTransactionsToCsvHandler
    )

    app.get('/transactions',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.transactions.*', 'store.transactions.read']),
        getAllTransactionsHandler
    )

    // Permissions
    app.get('/permissions', 
        requiresUser,
        getPermissionsHandler
    )

    // Roles
    app.post('/roles', 
        requiresUser,
        createRoleHandler
    )

    app.get('/roles', 
        requiresUser,
        getRolesHandler
    )

    app.get('/roles/:roleId', 
        requiresUser,
        getRoleHandler
    )

    app.patch('/roles/:roleId', 
        requiresUser,
        updateRoleHandler
    )

    app.post('/initialize-purchase',
        initializePaymentHandler
    )

    app.get('/verify-payment/:paystackReference',
        verifyTransactionHandler
    )

    app.post('/subscription-plans',
        requiresAdministrator,
        requiresPermissions(['*', 'subscription-plans.*', 'subscription-plans.create']),
        validateRequest(createSubscriptionPlanSchema),
        createSubscriptionPlanHandler
    )

    app.get('/subscription-plans',
        getSubscriptionPlansHandler
    )

    app.get('/subscription-plans/:subscriptionPlanId',
        validateRequest(getSubscriptionPlanSchema),
        findSubscriptionPlanHandler
    )

    app.patch('/subscription-plans/:subscriptionPlanId',
        requiresAdministrator,
        requiresPermissions(['*', 'subscription-plans.*', 'subscription-plans.update']),
        validateRequest(getSubscriptionPlanSchema),
        updateSubscriptionPlanHandler
    )

    app.post('/subscriptions',
        requiresAdministrator,
        requiresPermissions(['*', 'subscriptions.*', 'subscriptions.create']),
        validateRequest(createSubscriptionSchema),
        createSubscriptionHandler
    )

    app.get('/current-subscription',
        findActiveStoreSubscriptionHandler
    )

    app.get('/current-subscription/downgrade/:plan',
        requiresUser,
        requiresPermissions(['*', 'store.*', 'store.subscriptions.*', 'store.subscriptions.create']),
        downgradeSubscriptionHandler
    )

    app.post('/subscriptions',
        requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'subscriptions.*', 'subscriptions.create']),
        validateRequest(createSubscriptionSchema),
        createSubscriptionHandler
    )

    app.get('/subscriptions',
        requiresAdministrator,
        requiresPermissions(['*', 'store.*', 'subscriptions.*', 'subscriptions.create']),
        getSubscriptionsHandler
    )

    /**
     * Promotions
     */

    app.post('/promotions',
        requiresUser,
        requiresFeatureSubscription('promotions-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.create']),
        createPromotionHandler
    )

    app.get('/promotions',
        requiresUser,
        requiresFeatureSubscription('promotions-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.read']),
        getPromotionsHandler
    )

    app.get('/promotions/:promotionId',
        requiresUser,
        requiresFeatureSubscription('promotions-management'),
        getPromotionHandler
    )

    app.patch('/promotions/:promotionId',
        requiresUser,
        requiresFeatureSubscription('promotions-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.update']),
        updatePromotionHandler
    )

    app.delete('/promotions/:promotionId',
        requiresUser,
        requiresFeatureSubscription('promotions-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.delete']),
        deletePromotionHandler
    )

    /**
     * Suppliers
     */

    app.post('/suppliers',
        requiresUser,
        requiresFeatureSubscription('supplier-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.create']),
        createSupplierHandler
    )

    app.get('/suppliers',
        requiresUser,
        requiresFeatureSubscription('supplier-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.read']),
        getSuppliersHandler
    )

    app.get('/suppliers/:supplierId',
        requiresUser,
        requiresFeatureSubscription('supplier-management'),
        getSupplierHandler
    )

    app.patch('/suppliers/:supplierId',
        requiresUser,
        requiresFeatureSubscription('supplier-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.update']),
        updateSupplierHandler
    )

    app.delete('/suppliers/:supplierId',
        requiresUser,
        requiresFeatureSubscription('supplier-management'),
        requiresPermissions(['store.*', 'store.promotions.*', 'store.promotions.delete']),
        deleteSupplierHandler
    )

    /**
     * Reviews
     */

    app.post('/reviews',
        createReviewHandler
    )

    // UPLOAD FILE
    app.post("/files/new", 
        requiresUser,
        upload.single("file"),
        newFileHandler
    )
    
    // UPLOAD MULTIPLE FILES
    app.post("/files/new/multiple", 
        requiresUser,
        upload.array("files", 10),
        newFilesHandler
    )

    /**
     * Data transformations
     */

    // transform categories
    // app.get('/data/transform/categories/:storeId',
    //     requiresUser,
    //     transformCategoriesHandler
    // )

    // // transform store items
    // app.get('/data/transform/store-items/:storeId',
    //     requiresUser,
    //     transformStoreItemsHandler
    // )

    // // transform store items
    // app.get('/data/transform/sale-items/:storeId',
    //     requiresUser,
    //     transformSaleItemsHandler
    // )

    // transform store items
    // app.post('/data/transform/menus',
    //     requiresUser,
    //     transformSaleItemsHandler
    // )

    // // transform store items
    // app.post('/data/transform/transactions',
    //     requiresUser,
    //     transformSaleItemsHandler
    // )

}


