import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import bankRoutes from "./routes/bankroutes";

dotenv.config();

const app=express();

app.use(cors());

app.use(express.json());

app.use("/api",bankRoutes);

app.listen(5000,()=>{

console.log("Server Running");

});