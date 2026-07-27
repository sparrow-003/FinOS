# Bank API Credentials & Setup Guide for AI Agent

## Environment Variables (.env)

```
PORT=5000
DOMAIN=obiebank-sbx.banfico.io
TENANT=provider
CLIENT_ID=corebank-spa
CLIENT_SECRET=corebank-spa-password
USERNAME=nivas.ganesan+aihackathonteame@banfico.com
PASSWORD=P2^lJ579%DymG#nCGac8
```

## API Endpoints (Resolved URLs)

| # | Method | URL | Purpose |
|---|--------|-----|---------|
| 1 | POST | `https://auth.obiebank-sbx.banfico.io/auth/realms/provider/protocol/openid-connect/token` | Get access token |
| 2 | POST | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts` | Create an account |
| 3 | GET | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts?type=domestic` | List all accounts |
| 4 | GET | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/{accountId}` | Get account by ID |
| 5 | GET | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/{accountId}/balances` | Get balance by account ID |
| 6 | POST | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/{accountId}/transactions` | Create transaction |
| 7 | GET | `https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/{accountId}/transactions` | Get transactions by account ID |

## API Workflow (Step-by-Step)

### Step 1: Get Access Token
- **URL**: POST to token endpoint
- **Body**: `application/x-www-form-urlencoded` with fields:
  - `client_id` = `corebank-spa`
  - `client_secret` = `corebank-spa-password`
  - `username` = `nivas.ganesan+aihackathonteame@banfico.com`
  - `password` = `P2^lJ579%DymG#nCGac8`
  - `grant_type` = `password`
- **Response**: Returns `access_token` (expires in 300 seconds / 5 minutes)
- **IMPORTANT**: Token must be refreshed every 5 minutes

### Step 2: All Subsequent Requests
- Every request after Step 1 requires this header:
  - `Authorization: Bearer {access_token}`
  - `Content-Type: application/json` (for POST/PUT)
  - `Accept: application/json, text/plain, */*`

### Step 3: Create Account (POST)
- **Body** (JSON):
```json
{
    "Nickname": "Savings",
    "Status": "Enabled",
    "AccountCategory": "Personal",
    "AccountTypeCode": "CACC",
    "Balance": "1000.00",
    "Currency": "GBP",
    "Account": [{
        "SchemeName": "UK.OBIE.SortCodeAccountNumber",
        "Identification": "12345678901234",
        "Name": "User Name",
        "SecondaryIdentification": "12345"
    }],
    "Servicer": {
        "SchemeName": "UK.OBIE.BICFI",
        "Identification": "SC802001",
        "Name": "ServicerNameSample"
    },
    "InternationalAccount": false
}
```
- **Response**: Returns `AccountId` — save this for subsequent requests

### Step 4: Fetch Accounts (GET)
- No body needed
- Returns array of accounts with their `AccountId`, `Nickname`, `Balance`, etc.

### Step 5: Get Balance (GET)
- Use the `AccountId` from Step 3/4 in the URL
- Returns balance details including `Amount`, `Currency`, `CreditDebitIndicator`

### Step 6: Create Transaction (POST)
- **Body** (JSON):
```json
{
    "TransactionReference": "Ref123456789012",
    "Amount": { "Amount": "150.00", "Currency": "GBP" },
    "CreditDebitIndicator": "Credit",
    "Status": "PDNG",
    "BookingDateTime": "2026-07-20T07:30:00Z",
    "ValueDateTime": "2026-07-20T07:30:00Z",
    "TransactionInformation": "Test payment",
    "BankTransactionCode": { "Code": "IssuedCreditTransfer", "SubCode": "AutomaticTransfer" },
    "Balance": { "Amount": { "Amount": "1150.00", "Currency": "GBP" }, "CreditDebitIndicator": "Credit", "Type": "ITBD" }
}
```

### Step 7: Get Transactions (GET)
- Use `AccountId` in URL
- Returns list of transactions for that account

## AI Agent Setup Instructions

### What the AI Agent Must Do:

1. **Load credentials** from `.env` file or environment variables
2. **Get token** by calling the token endpoint
3. **Create account(s)** by POSTing to accounts endpoint
4. **Extract AccountId** from response and store it
5. **Fetch accounts list** to verify creation
6. **Get balance** for the created account
7. **Create a transaction** against the account
8. **Get transactions** to verify the transaction was created
9. **Handle token expiry** — refresh token every 5 minutes or before each batch of requests
10. **Error handling** — check response status codes and retry on 401 (re-authenticate)

### Sample PowerShell Script (for AI Agent to execute):

```powershell
# Step 1: Get token
$authBody = @{
    client_id = "corebank-spa"
    client_secret = "corebank-spa-password"
    username = "nivas.ganesan+aihackathonteame@banfico.com"
    password = "P2^lJ579%DymG#nCGac8"
    grant_type = "password"
}
$authResponse = Invoke-RestMethod -Uri "https://auth.obiebank-sbx.banfico.io/auth/realms/provider/protocol/openid-connect/token" -Method Post -Body $authBody -ContentType "application/x-www-form-urlencoded"
$token = $authResponse.access_token
$headers = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json"; Accept = "application/json, text/plain, */*" }

# Step 2: Create account
$accountBody = '{"Nickname":"Test","Status":"Enabled","AccountCategory":"Personal","AccountTypeCode":"CACC","Balance":"1000","Currency":"GBP","Account":[{"SchemeName":"UK.OBIE.SortCodeAccountNumber","Identification":"12345678901234","Name":"Test","SecondaryIdentification":"12345"}],"Servicer":{"SchemeName":"UK.OBIE.BICFI","Identification":"SC802001","Name":"Servicer"},"InternationalAccount":false}'
$accountResponse = Invoke-RestMethod -Uri "https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts" -Method Post -Headers $headers -Body $accountBody
$accountId = $accountResponse.Data.Account[0].AccountId

# Step 3: Get accounts
$accounts = Invoke-RestMethod -Uri "https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts?type=domestic" -Method Get -Headers $headers

# Step 4: Get balance
$balance = Invoke-RestMethod -Uri "https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/$accountId/balances" -Method Get -Headers $headers

# Step 5: Create transaction
$txBody = '{"TransactionReference":"Ref123456789012","Amount":{"Amount":"150.00","Currency":"GBP"},"CreditDebitIndicator":"Credit","Status":"PDNG","BookingDateTime":"2026-07-20T07:30:00Z","ValueDateTime":"2026-07-20T07:30:00Z","TransactionInformation":"Test payment","BankTransactionCode":{"Code":"IssuedCreditTransfer","SubCode":"AutomaticTransfer"},"Balance":{"Amount":{"Amount":"1150.00","Currency":"GBP"},"CreditDebitIndicator":"Credit","Type":"ITBD"}}'
$transaction = Invoke-RestMethod -Uri "https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/$accountId/transactions" -Method Post -Headers $headers -Body $txBody

# Step 6: Get transactions
$transactions = Invoke-RestMethod -Uri "https://core-api.obiebank-sbx.banfico.io/api/obie-aisp/v4.0/accounts/$accountId/transactions" -Method Get -Headers $headers
```

## Important Notes for AI Agent

- **Token expires in 5 minutes** — always get a fresh token before making requests
- **Password contains special chars** (`^`, `%`, `#`) — ensure proper URL encoding when using curl
- **`+` in email** must be encoded as `%2B` and `@` as `%40` in URL query strings
- **Content-Type** must be exact: `application/x-www-form-urlencoded` for token, `application/json` for all other POST requests
- **All account operations** require a valid bearer token in the Authorization header
- The API follows **OBIE (Open Banking Implementation Entity)** standards
- Base domain: `obiebank-sbx.banfico.io` (sandbox environment)
