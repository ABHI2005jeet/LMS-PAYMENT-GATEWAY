import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { catchAsync, AppError } from "../middleware/error.middleware.js";

/**
 * Check if current user has purchased a specific course
 * @route GET /api/v1/payments/courses/:courseId/purchase-status
 */
export const getCoursePurchaseStatus = catchAsync(async (req, res) => {
  const { courseId } = req.params;
// Find course with populated data
  const course = await Course.findById(courseId)
    .populate("creator", "name avatar")
    .populate("lectures", "lectureTitle videoUrl duration");

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  // Check if user has purchased the course
  const purchased = await CoursePurchase.exists({
    user: req.id,
    course: courseId,
    status: "completed",
  });

  res.status(200).json({
    success: true,
    data: {
      course,
      isPurchased: Boolean(purchased),
    },
  });
});

/**
 * Get all courses purchased by logged-in user
 * @route GET /api/v1/payments/purchased-courses
 */
export const getPurchasedCourses = catchAsync(async (req, res) => {
  // Query purchase records matching user ID and completed status
  const purchases = await CoursePurchase.find({
    userId:req.id,
    status: "completed",
  }).populate({
    path: "courseId", 
    select: "title thumbnail description category price",
    populate: {
      path: "creator",
      select: "name avatar",
    },
  });

  res.status(200).json({
    success: true,
    data: purchases.map((purchase) => purchase.course),
  });
});