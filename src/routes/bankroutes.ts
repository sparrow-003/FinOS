import {Router} from "express";
import * as controller from "../controller/bankcontroller";

const router=Router();

router.get("/accounts",controller.accounts);
router.post("/accounts",controller.createAccount);

router.get("/balance/:id",controller.balance);

router.get("/transactions/:id",controller.transactions);

export default router;