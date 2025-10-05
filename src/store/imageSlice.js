import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  src: null,
  transform: null,
  history: [],
  selectedFrame: {
    id: 'floral-gold',
    name: 'Floral Gold',
    category: 'Flowers',
    borderWidth: 25,
    borderColor: '#D4AF37',
    innerBorder: '#B8922E',
    shadowColor: 'rgba(0,0,0,0.4)',
    rx: 15,
    ry: 15,
    decorationType: 'floral',
    decorationColor: '#FFD700'
  },
};

const slice = createSlice({
  name: "image",
  initialState,
  reducers: {
    setImageSrc(state, action) {
      state.src = action.payload;
      state.transform = null;
      state.history = [];
    },
    setTransform(state, action) {
      const t = action.payload;
      if (state.transform) {
        state.history.push(state.transform);
      }
      state.transform = t;
    },
    resetTransform(state) {
      state.src = null;
      state.transform = null;
      state.history = [];
    },
    undo(state) {
      if (state.history.length) {
        state.transform = state.history.pop();
      }
    },
    setSelectedFrame(state, action) {
      state.selectedFrame = action.payload;
    },
  },
});

export const { 
  setImageSrc, 
  setTransform, 
  resetTransform, 
  undo,
  setSelectedFrame 
} = slice.actions;

export default slice.reducer;