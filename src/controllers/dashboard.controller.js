import mongoose from "mongoose";
import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
  // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
  const user = req.user;

  if (!user) {
    throw new ApiError(401, "Unauthorized: User not logged in");
  }

  const channelId = user._id;


  const channelStats = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      
      $lookup: {
        from: "videos",
        localField: "_id",
        foreignField: "owner",
        as: "videos",
      },
    },
    {
      
      $unwind: {
        path: "$videos",
        preserveNullAndEmptyArrays: true, 
      },
    },
    {
      
      $lookup: {
        from: "likes",
        localField: "videos._id",
        foreignField: "video",
        as: "videoLikes",
      },
    },
    {
      $group: {
        _id: "$_id",
        totalSubscribers: { $sum: { $size: "$subscribers" } },
        totalVideos: { $sum: 1 },
        totalVideoViews: { $sum: "$videos.views" },
        totalLikes: { $sum: { $size: "$videoLikes" } },
      },
    },
    {
      $project: {
        _id: 0, 
        totalSubscribers: 1,
        totalVideos: "$totalVideos",
        totalVideoViews: "$totalVideoViews",
        totalLikes: "$totalLikes",
      },
    },
  ]);

 
  const stats = channelStats[0];

  if (!stats) {
    throw new ApiError(500, "Failed to fetch channel stats");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, stats, "Channel stats fetched successfully"));
});

const getChannelVideos = asyncHandler(async (req, res) => {
  // TODO: Get all the videos uploaded by the channel
  const user = req.user;

  if (!user) {
    throw new ApiError(401, "Unauthorized: User not logged in");
  }

  const channelId = user._id;

  const channelVideos = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(channelId),
        isPublished: true, 
      },
    },
    {
   
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
        pipeline: [
          {
            $project: {
              username: 1,
              avatar: 1,
              fullName: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: "$owner",
    },
    {
      $sort: {
        createdAt: -1, 
      },
    },
  ]);

  if (!channelVideos || channelVideos.length === 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "Channel has no videos"));
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, channelVideos, "Channel videos fetched successfully")
    );
});

export { getChannelStats, getChannelVideos };
