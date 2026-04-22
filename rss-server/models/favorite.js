import mongoose from "mongoose";

const FavoriteSchema = new mongoose.Schema({
  user: {
    type: String,
    required: true
  },
  title: String,
  link: String,
  pubDate: String
}, { timestamps: true });

const FavoriteModel = mongoose.model("favorites", FavoriteSchema);

export default FavoriteModel;