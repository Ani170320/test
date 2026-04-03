import axios, { AxiosInstance } from 'axios';


const apiClient: AxiosInstance = axios.create({
    //baseURL: 'https://jmiazr2sjf.ap-south-1.awsapprunner.com/',
    baseURL: 'http://localhost:5000/',
    //baseURL: 'https://avi4zzwxh5.ap-south-1.awsapprunner.com/',
    //baseURL: 'https://a1f8-113-199-229-235.ngrok-free.app/',
      //baseURL: 'https://e2r6ag63u9.ap-south-1.awsapprunner.com',
//baseURL:'https://185e-2400-1a00-4ba0-996d-d463-6c30-65c2-2e24.ngrok-free.app',
  //baseURL:'https://2fe2-120-89-104-30.ngrok-free.app',
   
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true'
    },
    
});

const HomeService = {
  
  getUser: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('getUser', params);
      console.log('user', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  updateUser: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('updateUser', params);
      console.log('update-user', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getData: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('getData', params);
      console.log('resp', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getCarousel: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('retriveHSBOffers', params);
      console.log('carou resp', response.data);
      
      return response.data.offers;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },
    
  loginUser: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('newLoginUser', params);
      console.log('login resp', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },
  
  confirmOTP: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('newConfirmOtp', params);
      console.log('login resp', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  logUserEvent: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('logUserEvent', params);      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },
  
  logUserEventWithInfo: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('logUserEventWithInfo', params);      
      return response.data;
    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getVouchers: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('getHomePageNew', params);
      console.log('vocuch resp', response.data);
      
      return response.data.matching_offers;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getDenominations: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('getEdenredVouchersDenominations', params);
      console.log('denom resp', response.data.vouchers);
      
      return response.data.vouchers;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  
  insertCart: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('upsertCartItem', params);
      console.log('denom resp', response.data);
      
      return response.data;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getCartCount : async (params: Record<string, unknown> = {}) => {
    try {
        const response = await apiClient.post('retrieveCartItem', params);
        // console.log('cart', response.data.cart_items);
      
        return response.data.cart_items;

    } catch (error) {
        console.error("Error fetching cart count:", error);
    }
  },

  generateToken: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('generate-token', params);
      console.log('token', response.data.token);
      
      return response.data.token;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  insertUserOrder: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('insertUserOrder', params);      
      return response.data.user_order_id;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  updateUserOrder: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('updateUserOrder', params);      
      return response.data.user_order_id;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  processPaidOrder: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('processPaidOrder', params);      
      return response.data.user_order_id;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  getUserVoucher: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('getUserVouchers', params);      
      return response.data.user_voucher;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },

  searchOffers: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('searchOffers', params);      
      return response.data.matching_offers;

    } catch (error) {
      console.error('Error in getData:', error);
      throw error;
    }
  },
   getSubscriptionPlans: async () => {
    try {
      const response = await apiClient.get('getSubscriptionPlans');
      return response.data.subscription_plans;
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      throw error;
    }
  },
  createDecentroPaymentLink: async (params: Record<string, unknown> = {}) => {
  try {

    const response = await apiClient.post("createDecentroPaymentLink", params);

    return response.data;

  } catch (error) {

    console.error("Payment API error:", error);
    throw error;

  }
  },
  insertB2cSubscription: async (params: Record<string, unknown> = {}) => {
    try {
      const response = await apiClient.post('insertB2cSubscription', params);
      return response.data;
    } catch (error) {
      console.error('Error inserting b2c subscription:', error);
      throw error;
    }
  },
  addPaymentMethod: async (params: Record<string, unknown> = {}) => {
  try {
    const response = await apiClient.post('/addPaymentMethod', params); 
    console.log('add payment method resp', response.data);

    return response.data;

  } catch (error) {
    console.error('Error in addPaymentMethod:', error);
    throw error;
  }
},

getCardList: async (params: Record<string, unknown> = {}) => {
  try {
    const response = await apiClient.post('getCardList', params);
    console.log('card list', response.data);

    return response.data; 

  } catch (error) {
    console.error('Error in getCardList:', error);
    throw error;
  }
},
getPaymentMethods: async (params: Record<string, unknown> = {}) => {
  try {
    const response = await apiClient.post('/getPaymentMethods', params); 
    console.log('user cards resp', response.data);

    return response.data;

  } catch (error) {
    console.error('Error fetching user cards:', error);
    throw error;
  }
},
deletePaymentMethod: async (params: Record<string, unknown> = {}) => {
  try {
    const response = await apiClient.post('/deletePaymentMethod', params);
    console.log('delete payment method resp', response.data);
    return response.data;
  } catch (error) {
    console.error('Error deleting card:', error);
    throw error;
  }
},
  getPaymentHistory: async (params: Record<string, unknown> = {}) => {
    try {
      // The backend endpoint accepting UID and phone_number
      const response = await apiClient.post('/getPaymentHistory', params);
      console.log('payment history resp', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  },

  getDecentroTxnStatus: async (reference_id: string) => {
    try {
      // The backend endpoint for checking transaction status
      const response = await apiClient.get(`/getDecentroTxnStatus?reference_id=${reference_id}`);
      return response.data;
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  },
};

export default HomeService;