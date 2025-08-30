import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";
import { Video } from "../models/video.model.js"; // Importing Video model for getLikedVideos

/**
 * @description Toggles the like status on a video. If a like exists, it deletes it.
 * If not, it creates a new like.
 * @route POST /api/v1/likes/toggle/v/:videoId
 * @access Private
 */
const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized access");
  }

  
  const existingLike = await Like.findOne({
    video: videoId,
    likedBy: userId,
  });

  if (existingLike) {
    
    await Like.findByIdAndDelete(existingLike._id);

    return res
      .status(200)
      .json(
        new ApiResponse(200, { isLiked: false }, "Video unliked successfully")
      );
  } else {
    
    const newLike = await Like.create({
      video: videoId,
      likedBy: userId,
    });

    if (!newLike) {
      throw new ApiError(500, "Failed to like the video");
    }

    return res
      .status(201)
      .json(
        new ApiResponse(201, { isLiked: true }, "Video liked successfully")
      );
  }
});

/**
 * @description Toggles the like status on a comment.
 * @route POST /api/v1/likes/toggle/c/:commentId
 * @access Private
 */
const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized access");
  }

  const existingLike = await Like.findOne({
    comment: commentId,
    likedBy: userId,
  });

  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    return res
      .status(200)
      .json(
        new ApiResponse(200, { isLiked: false }, "Comment unliked successfully")
      );
  } else {
    const newLike = await Like.create({
      comment: commentId,
      likedBy: userId,
    });

    if (!newLike) {
      throw new ApiError(500, "Failed to like the comment");
    }

    return res
      .status(201)
      .json(
        new ApiResponse(201, { isLiked: true }, "Comment liked successfully")
      );
  }
});

/**
 * @description Toggles the like status on a tweet.
 * @route POST /api/v1/likes/toggle/t/:tweetId
 * @access Private
 */
const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }

  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized access");
  }

  const existingLike = await Like.findOne({
    tweet: tweetId,
    likedBy: userId,
  });

  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    return res
      .status(200)
      .json(
        new ApiResponse(200, { isLiked: false }, "Tweet unliked successfully")
      );
  } else {
    const newLike = await Like.create({
      tweet: tweetId,
      likedBy: userId,
    });

    if (!newLike) {
      throw new ApiError(500, "Failed to like the tweet");
    }

    return res
      .status(201)
      .json(
        new ApiResponse(201, { isLiked: true }, "Tweet liked successfully")
      );
  }
});

/**
 * @description Retrieves a list of all videos liked by the authenticated user.
 * @route GET /api/v1/likes/videos
 * @access Private
 */
const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized access");
  }

  const likedVideos = await Like.aggregate([
    {
      $match: {
        likedBy: new mongoose.Types.ObjectId(userId),
        
        video: { $exists: true },
      },
    },
    {
      
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "video",
      },
    },
    {
      
      $unwind: "$video",
    },
    {
      
      $replaceRoot: { newRoot: "$video" },
    },
  ]);

  
  if (!likedVideos || likedVideos.length === 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "User has not liked any videos"));
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, likedVideos, "Liked videos fetched successfully")
    );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
