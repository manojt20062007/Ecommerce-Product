import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from '../../services/cartService';

export const fetchCartAsync = createAsyncThunk('cart/fetchCart', async (_, thunkAPI) => {
  try {
    const response = await getCart();
    return response.data.data || { items: [] };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to fetch cart');
  }
});

export const addToCartAsync = createAsyncThunk('cart/addToCart', async (payload, thunkAPI) => {
  try {
    const response = await addToCart(payload);
    thunkAPI.dispatch(fetchCartAsync());
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to add item to cart');
  }
});

export const updateCartItemAsync = createAsyncThunk('cart/updateCartItem', async ({ itemId, quantity }, thunkAPI) => {
  try {
    const response = await updateCartItem(itemId, { quantity });
    thunkAPI.dispatch(fetchCartAsync());
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to update item quantity');
  }
});

export const removeCartItemAsync = createAsyncThunk('cart/removeCartItem', async (itemId, thunkAPI) => {
  try {
    const response = await removeCartItem(itemId);
    thunkAPI.dispatch(fetchCartAsync());
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to remove item from cart');
  }
});

export const clearCartAsync = createAsyncThunk('cart/clearCart', async (_, thunkAPI) => {
  try {
    const response = await clearCart();
    return response.data.data || { items: [] };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to clear cart');
  }
});

const initialState = {
  cart: { items: [] },
  loading: false,
  error: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCart(state) {
      state.cart = { items: [] };
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCartAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCartAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCartAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(clearCartAsync.fulfilled, (state) => {
        state.cart = { items: [] };
      });
  }
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
