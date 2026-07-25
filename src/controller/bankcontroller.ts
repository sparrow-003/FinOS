import type { Response } from "express";
import type { AuthedRequest } from "../middleware/auth";
import * as bank from "../services/bankservice";
import { BankAuthError } from "../services/bankservice";

function handleBankError(res: Response, label: string, error: any) {
  if (error instanceof BankAuthError) {
    console.error(`${label}: auth with Banfico failed`, error.status, error.body);
    res.status(503).json({
      success: false,
      message: "The Banfico sandbox is currently unavailable — please try again shortly",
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

export async function accounts(req: AuthedRequest, res: Response) {
  try {
    console.log(`[bankcontroller] /accounts called by user: ${req.user?.username}`);
    const data = await bank.getAccounts(req.user!.banficoToken);
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Accounts API Error", error);
  }
}

export async function createAccount(req: AuthedRequest, res: Response) {
  // Banfico AISP doesn't support creating accounts, so we return a mock account
  // for the frontend UI.
  console.log(`[bankcontroller] POST /accounts (mock link) by user: ${req.user?.username}`);
  const mockAccount = {
    id: `mock-${Date.now()}`,
    bank: "Banfico",
    name: req.body.nickname || "Linked Account",
    last4: "9999",
    type: "checking",
    balance: 5000,
    currency: "GBP",
    status: "Enabled",
    color: "hsl(215 89% 47%)"
  };
  res.json(mockAccount);
}

export async function balance(req: AuthedRequest, res: Response) {
  try {
    const data = await bank.getBalance(req.params.id as string, req.user!.banficoToken);
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Balance API Error", error);
  }
}

export async function transactions(req: AuthedRequest, res: Response) {
  try {
    const data = await bank.getTransactions(req.params.id as string, req.user!.banficoToken);
    res.json(data);
  } catch (error: any) {
    handleBankError(res, "Transactions API Error", error);
  }
}