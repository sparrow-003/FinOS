import type { Request, Response } from "express";
import * as bank from "../services/bankservice";
import { BankAuthError } from "../services/bankservice";

function handleBankError(res: Response, label: string, error: any) {
  if (error instanceof BankAuthError) {
    console.error(`${label}: auth with Banfico failed`, error.status, error.body);
    res.status(502).json({
      success: false,
      message: "Failed to authenticate with the Banfico sandbox",
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    });
    return;
  }

  console.error(`${label}:`, error.message);
  res.status(500).json({
    success: false,
    message: error.message,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined
  });
}

export async function accounts(_req: Request, res: Response) {
  try {
    const data = await bank.getAccounts();
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Accounts API Error", error);
  }
}

export async function balance(req: Request, res: Response) {
  try {
    const data = await bank.getBalance(req.params.id as string);
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Balance API Error", error);
  }
}

export async function transactions(req: Request, res: Response) {
  try {
    const data = await bank.getTransactions(req.params.id as string);
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Transactions API Error", error);
  }
}