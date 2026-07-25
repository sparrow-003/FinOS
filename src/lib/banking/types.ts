export type AccountType = "checking" | "savings" | "credit" | "loan" | "investment";

export type AccountDTO = {
  id: string;
  bankName: string;
  accountNumber: string;
  nickname: string;
  type: AccountType;
  currency: string;
  balance: number;
  status: string;
  color: string;
  syncedAt: string;
};

export type BalanceDTO = {
  accountId: string;
  currentBalance: number;
  currency: string;
  creditDebitIndicator: "Credit" | "Debit";
  lastUpdated: string;
};

export type TransactionDTO = {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  merchant: string;
  description: string;
  creditDebitIndicator: "Credit" | "Debit";
  date: string;
  status: string;
  category: string;
  risk: number;
};

export type SyncResult = {
  success: boolean;
  accountsSynced: number;
  transactionsSynced: number;
  duplicatesSkipped: number;
  errors: string[];
  syncedAt: string;
};

export type BankConnectionStatus = {
  connected: boolean;
  lastSyncAt: string | null;
  accountsCount: number;
  transactionsCount: number;
  error: string | null;
};

export type ApiResult<T> = {
  success: boolean;
  data: T | null;
  error: string | null;
};

export type SyncStatus = {
  lastSyncAt: string | null;
  inProgress: boolean;
  result: SyncResult | null;
};

export type OBIETokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope?: string;
};

export type OBIEAccount = {
  AccountId: string;
  Currency: string;
  AccountType: string;
  AccountSubType: string;
  Account?: { SchemeName: string; Identification: string; Name: string; SecondaryIdentification?: string }[];
  Servicer?: { SchemeName: string; Identification: string; Name: string };
  Status?: string;
  StatusUpdateDateTime?: string;
  OpeningDate?: string;
};

export type OBIEAccountsResponse = { Data: { Account: OBIEAccount[] } };

export type OBIEBalance = {
  AccountId: string;
  Amount: { Amount: string; Currency: string };
  CreditDebitIndicator: "Credit" | "Debit";
  LastUpdatedDateTime?: string;
  Type?: string;
};

export type OBIEBalancesResponse = { Data: { Balance: OBIEBalance[] } };

export type OBIETransaction = {
  TransactionId: string;
  AccountId: string;
  Amount: { Amount: string; Currency: string };
  CreditDebitIndicator: "Credit" | "Debit";
  Status: string;
  BookingDateTime: string;
  ValueDateTime?: string;
  TransactionInformation?: string;
  MerchantDetails?: { MerchantName?: string; MerchantCategoryCode?: string };
  BankTransactionCode?: { Code: string; SubCode: string };
  ProprietaryBankTransactionCode?: { Code: string; Issuer: string };
  Balance?: { Amount: { Amount: string; Currency: string }; CreditDebitIndicator: "Credit" | "Debit"; Type: string };
};

export type OBIETransactionsResponse = { Data: { Transaction: OBIETransaction[] } };

export type CreateAccountRequest = {
  Nickname: string;
  StatusUpdateDateTime: string;
  OpeningDate: string;
  Status: string;
  AccountCategory: string;
  AccountTypeCode: string;
  Balance: string;
  Currency: string;
  Account: {
    SchemeName: string;
    Identification: string;
    Name: string;
    SecondaryIdentification: string;
  }[];
  Servicer: {
    SchemeName: string;
    Identification: string;
    Name: string;
  };
  StatementFrequencyAndFormat: {
    CommunicationMethod: string;
    Format: string;
    Frequency: string;
  }[];
  InternationalAccount: boolean;
};

export type CreateTransactionRequest = {
  TransactionReference: string;
  Amount: { Amount: string; Currency: string };
  CreditDebitIndicator: "Credit" | "Debit";
  Status: string;
  BookingDateTime: string;
  ValueDateTime: string;
  TransactionInformation: string;
  BankTransactionCode: { Code: string; SubCode: string };
  ProprietaryBankTransactionCode: { Code: string; Issuer: string };
  Balance: { Amount: { Amount: string; Currency: string }; CreditDebitIndicator: "Credit" | "Debit"; Type: string };
  MerchantDetails: { MerchantName: string; MerchantCategoryCode: string };
};
