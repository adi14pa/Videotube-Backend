import mongoose, { isValidObjectId } from "mongoose";
import { Comment } from "../models/comment.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";

const getVideoComments = asyncHandler(async (req, res) => {
  // TODO: get all comments for a video
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

 
  const pipeline = [
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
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
  ];


  const options = {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
  };

  const commentsAggregate = Comment.aggregate(pipeline);
  const result = await Comment.aggregatePaginate(commentsAggregate, options);

  if (!result) {
    throw new ApiError(500, "Failed to fetch comments");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Comments fetched successfully"));
});

const addComment = asyncHandler(async (req, res) => {
  // TODO: add a comment to a video
  const { videoId } = req.params;
  const { content } = req.body;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Content is required to add a comment");
  }


  const owner = req.user?._id;
  if (!owner) {
    throw new ApiError(401, "Unauthorized: User not logged in");
  }

  const comment = await Comment.create({
    content,
    video: videoId,
    owner,
  });

  if (!comment) {
    throw new ApiError(500, "Something went wrong while adding the comment");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, comment, "Comment added successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
  // TODO: update a comment
  const { commentId } = req.params;
  const { content } = req.body;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Content is required to update a comment");
  }


  const comment = await Comment.findOneAndUpdate(
    {
      _id: commentId,
      owner: req.user?._id, // Authorization check
    },
    {
      $set: {
        content,
      },
    },
    { new: true, runValidators: true } 
  );

  if (!comment) {
    throw new ApiError(
      404,
      "Comment not found or you are not authorized to update this comment"
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment updated successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  // TODO: delete a comment
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  const comment = await Comment.findOneAndDelete({
    _id: commentId,
    owner: req.user?._id, // Authorization check
  });

  if (!comment) {
    throw new ApiError(
      404,
      "Comment not found or you are not authorized to delete this comment"
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { commentId }, "Comment deleted successfully"));
});

export { getVideoComments, addComment, updateComment, deleteComment };
