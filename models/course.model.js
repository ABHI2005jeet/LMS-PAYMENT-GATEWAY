import mongoose from "mongoose"

// Subdocument schema for individual user ratings
const ratingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    reviewText: {
      type: String,
      trim: true,
      maxLength: [500, "Review cannot exceed 500 characters"],
    },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema({
    title:{
        type:String,
        required:[true, 'Course title is required'],
        trim:true,
        maxLength:[100, 'Course title cannot exceed 100 characters']
    },
    subtitle:{
        type:String,
        trim:true,
        maxLength:[200, 'Course subtitle cannot exceed 200 characters']
    },
    description:{
        type:String,
        trim:true
    },
    category:{
        type:String,
        required:[true, 'Course category is required'],
        trim:true
    },
    level:{
        type:String,
        enum:{
            values:['beginner', 'intermediate', 'advanced'],
            message:'Please select a valid course level'
        },
        default:'beginner'
    },
    price:{
        type:Number,
        required:[true, 'Course price is required'],
        min:[0, 'Course price must be non-negative']
    },
    thumbnail:{
        type:String,
        required:[true, 'Course thumbnail is required']
    },
    enrolledStudents:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'User'
        }
    ],
    lectures:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Lecture"
        }
    ],
    instructor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:[true, 'Course instructor is required']
    },
    isPublished:{
        type:Boolean,
        default:false
    },
    totalDuration:{
        type:Number,
        default:0
    },
    totalLectures:{
        type:Number,
        default:0
    },
    // Array of embedded ratings inside the course
    ratings: [ratingSchema],
  
}, {
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}
});

// Dynamic Virtual Getter for Average Rating
courseSchema.virtual("averageRating").get(function () {
  if (!this.ratings || this.ratings.length === 0) return 0;
  const total = this.ratings.reduce((sum, item) => sum + item.rating, 0);
  return Math.round((total / this.ratings.length) * 10) / 10;
});
//Dynamic Virtual Getter for Total Rating Count
courseSchema.virtual("totalRatings").get(function () {
  return this.ratings ? this.ratings.length : 0;
});
// Update total lectures count when lectures are modified
courseSchema.pre('save', function(next){
    if(this.lectures){
        this.totalLectures = this.lectures.length;
    }
    next();
});

export const Course = mongoose.model("Course", courseSchema);