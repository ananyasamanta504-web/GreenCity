import mongoose from 'mongoose';

const contentReportSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ['pledge', 'green_location'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 500
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open'
    },
    moderatorNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: ''
    }
  },
  { timestamps: true }
);

contentReportSchema.index({ status: 1, createdAt: -1 });

export const ContentReport = mongoose.model('ContentReport', contentReportSchema);
