import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema(
  {
    text: {
        type:String,
        required: true,
        maxLength: [1000, "Text max length is 1000"],           
    },
    photos: {
        type:String,
        required: true,
    },
    color:{
      type:String
    }
  },
  {
    timestamps: true,
  }
);

const About = mongoose.models.About || mongoose.model("About", aboutSchema);
export default About;
