import { createSlice } from '@reduxjs/toolkit';

const infoSlice = createSlice({
  name: 'info',
  initialState: {},
  reducers: {
    updateLoadingStage: (state, action) => {
      state.loadingStage = action.payload;
    },
  },
});

export const { updateLoadingStage } = infoSlice.actions;

export default infoSlice.reducer;
