import type { Request, Response } from "express";
import httpStatus from "http-status";

import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { rewardsService } from "./rewards.service";

const getMyRewards = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.getRewardProfileFromDB(
    req.user!.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Rewards fetched successfully",
    data: result,
  });
});

const getMyTransactions = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.getTransactionsFromDB(
    req.user!.userId,
    {
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
      source: req.query.source as string | undefined,
    }
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reward history fetched successfully",
    data: result,
    meta: result.meta,
  });
});

const getShop = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.getShopFromDB(req.user!.userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reward shop fetched successfully",
    data: result,
  });
});

const purchaseItem = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.purchaseShopItem(
    req.user!.userId,
    req.params.slug as string
  );

  sendResponse(res, {
    success: true,
    statusCode: result.alreadyOwned
      ? httpStatus.OK
      : httpStatus.CREATED,
    message: result.alreadyOwned
      ? "You already own this reward"
      : "Reward purchased successfully",
    data: result,
  });
});

export const rewardsController = {
  getMyRewards,
  getMyTransactions,
  getShop,
  purchaseItem,
};
