/** Tab definitions: first column is always `id`. Keep in sync with js/schema.js. */
var SCHEMA = {
  Tasks:       ['id','title','description','status','priority','category','due_date','recurring','created_on','completed_on','notes'],
  Links:       ['id','title','url','category','login_hint','tags','notes','pinned','added_on'],
  Investments: ['id','name','type','platform','invested_amt','current_value','units','start_date','maturity_date','sip_amt','sip_day','nominee','notes'],
  Cards:       ['id','nickname','bank','network','last4','type','expiry','limit','bill_day','due_day','annual_fee_date','notes'],
  Spends:      ['id','datetime','amount','type','merchant','category','account_or_card','source','raw_sms','reviewed','notes'],
  Rules:       ['id','keyword','category'],
  Budgets:     ['id','category','monthly_limit']
};
/** Tabs the web app may read/write. Rules/Budgets are edited directly in the Sheet. */
var API_TABS = ['Tasks','Links','Investments','Cards','Spends'];

var DEFAULT_RULES = [
  ['swiggy','Food'],['zomato','Food'],['dominos','Food'],['bigbasket','Groceries'],['blinkit','Groceries'],['zepto','Groceries'],['dmart','Groceries'],
  ['uber','Travel'],['ola','Travel'],['irctc','Travel'],['redbus','Travel'],['makemytrip','Travel'],['petrol','Fuel'],['hpcl','Fuel'],['bpcl','Fuel'],['indianoil','Fuel'],
  ['airtel','Bills'],['jio','Bills'],['bescom','Bills'],['electricity','Bills'],['tata power','Bills'],['act fibernet','Bills'],['emi','Rent/EMI'],['rent','Rent/EMI'],
  ['amazon','Shopping'],['flipkart','Shopping'],['myntra','Shopping'],['apollo','Health'],['pharmeasy','Health'],['netflix','Entertainment'],['spotify','Entertainment'],['bookmyshow','Entertainment'],
  ['zerodha','Investments'],['groww','Investments'],['sip','Investments'],['mutual fund','Investments']
];

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
