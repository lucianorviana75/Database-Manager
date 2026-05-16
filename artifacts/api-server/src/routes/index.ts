import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import ticketsRouter from "./tickets";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(ticketsRouter);

export default router;
