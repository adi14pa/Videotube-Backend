import mongoose, { isValidObjectId } from "mongoose";
import { Tweet } from "../models/tweet.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";

const createTweet = asyncHandler(async (req, res) => {

   const{ content } = req.body;
   if(!content){
    throw new ApiError(400,"Content is required for creating a tweet")
   }
   
   const owner = req.user?._id;
   if (!owner) {
     throw new ApiError(401, "Unauthorized: User not logged in");
   }

   const tweet = await Tweet.create({
        content,
        owner,
});

   if(!tweet) {
    throw new ApiError(500, "Something went wrong while creating the tweet");
    }
   
    return res
        .status(201)
        .json(new ApiResponse(201, tweet, "Tweet created successfully"));
});        

const getUserTweets = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const tweets = await Tweet.aggregate([
    {
    $match: {
         owner: userId,
    },
},
{
     $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerDetails",
                pipeline: [
                    {
                        // Project only the necessary fields from the user
                        $project: {
                            username: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
},
{
     $unwind: "$ownerDetails",
},
{
     $sort: {
                createdAt: -1,
            },
},
{
     $project: {
                _id: 1,
                content: 1,
                createdAt: 1,
                ownerDetails: 1,
            },
},
  ]);
  if(!tweets){
    throw new ApiError(200, "Something went wrong while fetching user tweets");
  }

   return res
        .status(200)
        .json(
            new ApiResponse(200, tweets, "User tweets fetched successfully")
        );

});

const updateTweet = asyncHandler(async (req, res) => {
   const { tweetId } = req.params;
    const { content } = req.body;

    if(!isValidObjectId(tweetId)) {
      throw new ApiError(400,"Invalid tweet ID");
    }

    if(!content){
      throw new ApiError(400,"Content is required to update a tweet")
    }

    const tweet = await Tweet.findOneAndUpdate(
      {
        _id:tweetId,
        owner:req.user?._id,
      },
      {
        $set:{
          content,
        },
      },
      {new:true,runValidators:true}
    );

    if (!tweet){
      throw new ApiError(
        404,
        "Tweet not found or you are not authorized to update this tweet"
      );
    }

    return res
    .status(200)
    .json(new ApiResponse(200,tweet,"Tweet updated successfully"));
});

const deleteTweet = asyncHandler(async (req, res) => {
const {tweetId} = req.params;

if(!isValidObjectId(tweetId)) {
  throw new ApiError(400,"Invalid tweet ID");
}

const tweet = await Tweet.findOneAndDelete({
  _id:tweetId,
  owner:req.user?._id,
});

if(!tweet) {
  throw new ApiError(
    404,
    "Tweet not found or youare not authorized to delete this tweet"
  );
}

return res
.status(200)
.json(
  new ApiResponse(200,{ tweetId },"Tweet deleted successfully")
);
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
