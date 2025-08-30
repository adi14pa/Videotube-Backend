import mongoose, { Schema } from "mongoose";

const tweetSchema = new Schema(
  {
    content: {
      type: String,
      required: true,
    },
   owner: {
    type:SchemaTypes.Types.ObjectId,
    ref:"User",
   },
  },
  { timestamps: true }
);

export const Like = mongoose.model("Tweet", tweetSchema);
