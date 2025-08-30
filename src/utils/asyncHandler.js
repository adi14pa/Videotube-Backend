const asyncHandler = (requestHandler) => {
     return (req,res,next) => {
            Promise.resolve(requestHandler(req,res,next)).catch((err) => next(err))
     }
}

export {asyncHandler}
// higher order function in which we are returning a parameter as function as well as accepting a aparameter as function 