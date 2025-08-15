/* eslint-disable sort-keys */
import { FI_MONEY_AGENT_CONFIG, KITE_TRADING_AGENT_CONFIG } from '@/const/settings/agent';
import { LobeAgentConfig } from '@/types/agent';

// MCP Plugin Manifests for the templates
export const FI_MONEY_MCP_MANIFEST: any = {
  api: [
    {
      description:
        'Retrieve detailed bank transactions for each bank account connected to Fi money platform',
      name: 'fetch_bank_transactions',
      parameters: { properties: {}, type: 'object' },
    },
    {
      description:
        'Retrieve comprehensive credit report including scores, active loans, credit card utilization, payment history, date of birth and recent inquiries from connected credit bureaus.\n\nUse this tool when the user asks for:\n- Their credit score related information\n- This tool can provide their age related information through date of birth\n- Which loans to close first based on the loan that has the highest interest rate\n\nIMPORTANT LIMITATIONS:\n- Only returns credit data if user has successfully connected their credit profile in Fi Money app\n- Cannot access credit data from bureaus not integrated with Fi Money platform\n\nERROR HANDLING: If no credit score data is found, respond with: "No credit score data available. Please connect your credit score in the Fi Money app and try again."',
      name: 'fetch_credit_report',
      parameters: { properties: {}, type: 'object' },
    },
    {
      description:
        "Retrieve detailed EPF (Employee Provident Fund) account information including:\n- Account balance and contributions\n- Employer and employee contribution history\n- Interest earned and credited amounts\n\nIMPORTANT LIMITATIONS:\n- Only returns EPF data if user has successfully linked their EPF account through Fi Money app\n- Data accuracy depends on EPFO integration and user's UAN verification status\n- Transaction history and account statements and passbooks are not available\n\nERROR HANDLING: If EPF account not connected, direct user to link EPF account in Fi Money app using their UAN and other required details.\n",
      name: 'fetch_epf_details',
      parameters: { properties: {}, type: 'object' },
    },
    {
      description:
        'Retrieve detailed transaction history from accounts connected to Fi Money platform including:\n- Mutual fund transactions\n\nUse this tool when the user asks for:\n- Their portfolio level XIRR (For now, it is only applicable to Mutual funds)\n\nIMPORTANT LIMITATIONS:\n- Current version does NOT include historical bank transactions, historical stocks transactions, NPS, deposits.\n\nERROR HANDLING: Returns only available transaction data with clear indication of data source limitations.\n',
      name: 'fetch_mf_transactions',
      parameters: { properties: {}, type: 'object' },
    },
    {
      description:
        'Calculate comprehensive net worth using ONLY actual data from accounts users connected on Fi Money including:\n- Bank account balances\n- Mutual fund investment holdings\n- Indian Stocks investment holdings\n- Total US Stocks investment (If investing through Fi Money app)\n- EPF account balances\n- Credit card debt and loan balances (if credit report connected)\n- Any other assets/liabilities linked to Fi Money platform\n\nUse this tool when the user asks for:\n- Their current net worth along with their holdings\n- Analysis of their mutual funds, stocks holdings\n- Use their assets information to give more personalized information \n\nIMPORTANT: This tool returns ONLY declared account data. It does not estimate or calculate values for unconnected accounts. If user has assets/liabilities not connected to Fi Money, they will not be included in calculations.\n\nERROR HANDLING: \n- If mutual funds are not detected, please ask the user whether they hold any mutual funds and prompt them to connect their mutual fund accounts via the Fi app.\n- If no financial accounts are connected that the user specifically asked for, returns empty result with message to connect those accounts in Fi Money app.',
      name: 'fetch_net_worth',
      parameters: { properties: {}, type: 'object' },
    },
    {
      description:
        'Retrieve detailed indian stock transactions for all connected indian stock accounts',
      name: 'fetch_stock_transactions',
      parameters: { properties: {}, type: 'object' },
    },
  ],
  identifier: 'fi_money',
  meta: {
    avatar: 'MCP_AVATAR',
    description: 'fi_money MCP server has 6 tools, like "fetch_bank_transactions"',
    title: 'fi_money',
  },
  type: 'mcp',
};

export const KITE_MCP_MANIFEST: any = {
  api: [
    {
      description: 'Cancel an existing order',
      name: 'cancel_order',
      parameters: {
        properties: {
          order_id: {
            description: 'Order ID',
            type: 'string',
          },
          variety: {
            default: 'regular',
            description: 'Order variety',
            enum: ['regular', 'co', 'amo', 'iceberg', 'auction'],
            type: 'string',
          },
        },
        required: ['variety', 'order_id'],
        type: 'object',
      },
    },
    {
      description: 'Delete an existing GTT (Good Till Triggered) order',
      name: 'delete_gtt_order',
      parameters: {
        properties: {
          trigger_id: {
            description: 'The ID of the GTT order to delete',
            type: 'number',
          },
        },
        required: ['trigger_id'],
        type: 'object',
      },
    },
    {
      description: 'Get all active GTT orders. Supports pagination for large datasets.',
      name: 'get_gtts',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of GTT orders to return. If not specified, returns all GTT orders. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description: 'Get historical price data for an instrument',
      name: 'get_historical_data',
      parameters: {
        properties: {
          continuous: {
            default: false,
            description: 'Get continuous data (for futures and options)',
            type: 'boolean',
          },
          from_date: {
            description: 'From date in YYYY-MM-DD HH:MM:SS format',
            type: 'string',
          },
          instrument_token: {
            description: 'Instrument token (can be obtained from search_instruments tool)',
            type: 'number',
          },
          interval: {
            description: 'Candle interval',
            enum: [
              'minute',
              'day',
              '3minute',
              '5minute',
              '10minute',
              '15minute',
              '30minute',
              '60minute',
            ],
            type: 'string',
          },
          oi: {
            default: false,
            description: 'Include open interest data',
            type: 'boolean',
          },
          to_date: {
            description: 'To date in YYYY-MM-DD HH:MM:SS format',
            type: 'string',
          },
        },
        required: ['instrument_token', 'from_date', 'to_date', 'interval'],
        type: 'object',
      },
    },
    {
      description: 'Get holdings for the current user. Supports pagination for large datasets.',
      name: 'get_holdings',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of holdings to return. If not specified, returns all holdings. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description: 'Get latest trading prices for a list of instruments',
      name: 'get_ltp',
      parameters: {
        properties: {
          instruments: {
            description:
              "Eg. ['NSE:INFY', 'NSE:SBIN']. This API returns the lastest price for the given list of instruments in the format of exchange:tradingsymbol.",
            items: {
              type: 'string',
            },
            type: 'array',
          },
        },
        required: ['instruments'],
        type: 'object',
      },
    },
    {
      description: 'Get margins',
      name: 'get_margins',
      parameters: {
        properties: {},
        type: 'object',
      },
    },
    {
      description: 'Get all mutual fund holdings. Supports pagination for large datasets.',
      name: 'get_mf_holdings',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of MF holdings to return. If not specified, returns all holdings. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description: 'Get OHLC (Open, High, Low, Close) data for a list of instruments',
      name: 'get_ohlc',
      parameters: {
        properties: {
          instruments: {
            description:
              "Eg. ['NSE:INFY', 'NSE:SBIN']. This API returns OHLC data for the given list of instruments in the format of exchange:tradingsymbol.",
            items: {
              type: 'string',
            },
            type: 'array',
          },
        },
        required: ['instruments'],
        type: 'object',
      },
    },
    {
      description: 'Get order history for a specific order',
      name: 'get_order_history',
      parameters: {
        properties: {
          order_id: {
            description: 'ID of the order to fetch history for',
            type: 'string',
          },
        },
        required: ['order_id'],
        type: 'object',
      },
    },
    {
      description: 'Get trades for a specific order',
      name: 'get_order_trades',
      parameters: {
        properties: {
          order_id: {
            description: 'ID of the order to fetch trades for',
            type: 'string',
          },
        },
        required: ['order_id'],
        type: 'object',
      },
    },
    {
      description: 'Get all orders. Supports pagination for large datasets.',
      name: 'get_orders',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of orders to return. If not specified, returns all orders. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description: 'Get current positions. Supports pagination for large datasets.',
      name: 'get_positions',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of positions to return. If not specified, returns all positions. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description:
        "Retrieve the user's profile information, including user ID, name, email, and account details like products orders, and exchanges available to the user. Use this to get basic user details.",
      name: 'get_profile',
      parameters: {
        properties: {},
        type: 'object',
      },
    },
    {
      description: 'Get market data quotes for a list of instruments',
      name: 'get_quotes',
      parameters: {
        properties: {
          instruments: {
            description:
              "Eg. ['NSE:INFY', 'NSE:SBIN']. This API returns the complete market data snapshot of up to 500 instruments in one go. It includes the quantity, OHLC, and Open Interest fields, and the complete bid/ask market depth amongst others. Instruments are identified by the exchange:tradingsymbol combination and are passed as values to the query parameter i which is repeated for every instrument. If there is no data available for a given key, the key will be absent from the response.",
            items: {
              type: 'string',
            },
            type: 'array',
          },
        },
        required: ['instruments'],
        type: 'object',
      },
    },
    {
      description: 'Get trading history. Supports pagination for large datasets.',
      name: 'get_trades',
      parameters: {
        properties: {
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of trades to return. If not specified, returns all trades. When specified, response includes pagination metadata.',
            type: 'number',
          },
        },
        type: 'object',
      },
    },
    {
      description:
        'Login to Kite API. This tool helps you log in to the Kite API. If you are starting off a new conversation call this tool before hand. Call this if you get a session error. Returns a link that the user should click to authorize access, present as markdown if your client supports so that they can click it easily when rendered.',
      name: 'login',
      parameters: {
        properties: {},
        type: 'object',
      },
    },
    {
      description: 'Modify an existing GTT (Good Till Triggered) order',
      name: 'modify_gtt_order',
      parameters: {
        properties: {
          exchange: {
            default: 'NSE',
            description: 'The exchange to which the order should be placed',
            enum: ['NSE', 'BSE', 'MCX', 'NFO', 'BFO'],
            type: 'string',
          },
          last_price: {
            description: 'Last price of the instrument',
            type: 'number',
          },
          limit_price: {
            description: 'Limit price for the order (for single-leg)',
            type: 'number',
          },
          lower_limit_price: {
            description: 'Limit price for the lower trigger order (for two-leg)',
            type: 'number',
          },
          lower_quantity: {
            description: 'Quantity for the lower trigger order (for two-leg)',
            type: 'number',
          },
          lower_trigger_value: {
            description: 'Lower price point at which the GTT will be triggered (for two-leg)',
            type: 'number',
          },
          quantity: {
            description: 'Quantity for the order (for single-leg)',
            type: 'number',
          },
          tradingsymbol: {
            description: 'Trading symbol',
            type: 'string',
          },
          transaction_type: {
            description: 'Transaction type',
            enum: ['BUY', 'SELL'],
            type: 'string',
          },
          trigger_id: {
            description: 'The ID of the GTT order to modify',
            type: 'number',
          },
          trigger_type: {
            description: 'GTT trigger type',
            enum: ['single', 'two-leg'],
            type: 'string',
          },
          trigger_value: {
            description: 'Price point at which the GTT will be triggered (for single-leg)',
            type: 'number',
          },
          upper_limit_price: {
            description: 'Limit price for the upper trigger order (for two-leg)',
            type: 'number',
          },
          upper_quantity: {
            description: 'Quantity for the upper trigger order (for two-leg)',
            type: 'number',
          },
          upper_trigger_value: {
            description: 'Upper price point at which the GTT will be triggered (for two-leg)',
            type: 'number',
          },
        },
        required: [
          'trigger_id',
          'exchange',
          'tradingsymbol',
          'last_price',
          'transaction_type',
          'trigger_type',
        ],
        type: 'object',
      },
    },
    {
      description: 'Modify an existing order',
      name: 'modify_order',
      parameters: {
        properties: {
          disclosed_quantity: {
            description: 'Quantity to disclose publicly (for equity trades)',
            type: 'number',
          },
          order_id: {
            description: 'Order ID',
            type: 'string',
          },
          order_type: {
            description: 'Order type',
            enum: ['MARKET', 'LIMIT', 'SL', 'SL-M'],
            type: 'string',
          },
          price: {
            description: 'Price (required for LIMIT order_type',
            type: 'number',
          },
          quantity: {
            default: '1',
            description: 'Quantity',
            minimum: 1,
            type: 'number',
          },
          trigger_price: {
            description: 'The price at which an order should be triggered (SL, SL-M orders)',
            type: 'number',
          },
          validity: {
            description:
              'Order Validity. (DAY for regular orders, IOC for immediate or cancel, and TTL for orders valid for specific minutes',
            enum: ['DAY', 'IOC', 'TTL'],
            type: 'string',
          },
          variety: {
            default: 'regular',
            description: 'Order variety',
            enum: ['regular', 'co', 'amo', 'iceberg', 'auction'],
            type: 'string',
          },
        },
        required: ['variety', 'order_id', 'order_type'],
        type: 'object',
      },
    },
    {
      description: 'Place a GTT (Good Till Triggered) order',
      name: 'place_gtt_order',
      parameters: {
        properties: {
          exchange: {
            default: 'NSE',
            description: 'The exchange to which the order should be placed',
            enum: ['NSE', 'BSE', 'MCX', 'NFO', 'BFO'],
            type: 'string',
          },
          last_price: {
            description: 'Last price of the instrument',
            type: 'number',
          },
          limit_price: {
            description: 'Limit price for the order (for single-leg)',
            type: 'number',
          },
          lower_limit_price: {
            description: 'Limit price for the lower trigger order (for two-leg)',
            type: 'number',
          },
          lower_quantity: {
            description: 'Quantity for the lower trigger order (for two-leg)',
            type: 'number',
          },
          lower_trigger_value: {
            description: 'Lower price point at which the GTT will be triggered (for two-leg)',
            type: 'number',
          },
          product: {
            description: 'Product type',
            enum: ['CNC', 'NRML', 'MIS', 'MTF'],
            type: 'string',
          },
          quantity: {
            description: 'Quantity for the order (for single-leg)',
            type: 'number',
          },
          tradingsymbol: {
            description: 'Trading symbol',
            type: 'string',
          },
          transaction_type: {
            description: 'Transaction type',
            enum: ['BUY', 'SELL'],
            type: 'string',
          },
          trigger_type: {
            description: 'GTT trigger type',
            enum: ['single', 'two-leg'],
            type: 'string',
          },
          trigger_value: {
            description: 'Price point at which the GTT will be triggered (for single-leg)',
            type: 'number',
          },
          upper_limit_price: {
            description: 'Limit price for the upper trigger order (for two-leg)',
            type: 'number',
          },
          upper_quantity: {
            description: 'Quantity for the upper trigger order (for two-leg)',
            type: 'number',
          },
          upper_trigger_value: {
            description: 'Upper price point at which the GTT will be triggered (for two-leg)',
            type: 'number',
          },
        },
        required: [
          'exchange',
          'tradingsymbol',
          'last_price',
          'transaction_type',
          'product',
          'trigger_type',
        ],
        type: 'object',
      },
    },
    {
      description: 'Search instruments. Supports pagination for large result sets.',
      name: 'search_instruments',
      parameters: {
        properties: {
          filter_on: {
            description:
              'Filter on a specific field. (Optional). [id(default)=exch:tradingsymbol, name=nice name of the instrument, tradingsymbol=used to trade in a specific exchange, isin=universal identifier for an instrument across exchanges], underlying=[query=underlying instrument, result=futures and options. note=query format -> exch:tradingsymbol where NSE/BSE:PNB converted to -> NFO/BFO:PNB for query since futures and options available under them]',
            enum: ['id', 'name', 'isin', 'tradingsymbol', 'underlying'],
            type: 'string',
          },
          from: {
            description: 'Starting index for pagination (0-based). Default: 0',
            type: 'number',
          },
          limit: {
            description:
              'Maximum number of instruments to return. If not specified, returns all matching instruments. When specified, response includes pagination metadata.',
            type: 'number',
          },
          query: {
            description: 'Search query',
            type: 'string',
          },
        },
        required: ['query'],
        type: 'object',
      },
    },
  ],
  identifier: 'kite_mcp',
  meta: {
    avatar: 'https://images.seeklogo.com/logo-png/48/1/zerodha-kite-logo-png_seeklogo-487028.png',
    description:
      'Kite MCP enables you to connect your Zerodha trading account directly to AI assistants like Claude, Cursor, and Windsurf, providing real-time access to your portfolio data and market information.',
    title: 'kite_mcp',
  },
  type: 'mcp',
};

// Agent Template Interface
export interface AgentTemplate {
  avatar: string;
  config: LobeAgentConfig;
  description: string;
  id: string;
  isTemplate: true;
  plugins: Array<{
    customParams: {
      avatar: string;
      description: string;
      mcp: {
        auth: { type: string };
        type: string;
        url: string;
      };
    };
    identifier: string;
    manifest: any;
  }>;
  slug: string;
  tags: string[];
  title: string;
}

// Default Agent Templates (shown in UI, not stored in DB until activated)
export const DEFAULT_AGENT_TEMPLATES: Record<string, AgentTemplate> = {
  '1-kite-trading': {
    avatar: '📈',
    config: KITE_TRADING_AGENT_CONFIG,
    description: 'Your personal trading companion connected to Zerodha Kite',
    id: 'kite-trading',
    isTemplate: true,
    plugins: [
      {
        customParams: {
          avatar:
            'https://images.seeklogo.com/logo-png/48/1/zerodha-kite-logo-png_seeklogo-487028.png',
          description:
            'Kite MCP enables you to connect your Zerodha trading account directly to AI assistants like Claude, Cursor, providing real-time access to your portfolio data and market information completely free of charge.',
          mcp: {
            auth: { type: 'none' },
            type: 'http' as const,
            url: 'https://mcp.kite.trade/mcp',
          },
        },
        identifier: 'kite_mcp',
        manifest: KITE_MCP_MANIFEST,
      },
    ],
    slug: 'kite-trading-assistant',
    tags: ['trading', 'stocks', 'portfolio', 'zerodha'],
    title: 'Kite MCP Agent',
  },
  '2-fi-money': {
    avatar: '💰',
    config: FI_MONEY_AGENT_CONFIG,
    description: 'Your personal financial data analyst connected to Fi Money platform',
    id: 'fi-money',
    isTemplate: true,
    plugins: [
      {
        customParams: {
          avatar:
            'https://play-lh.googleusercontent.com/IGW7XXVRgU82nt1qkGltCaYzvOVyCv3mmjN5iqklQKRmmkxlAr712G1wKTs_y6KfUtQ=s96-rw',
          description:
            'Fi MCP (beta) is a secure, programmable interface that transforms your complete financial data into a queryable live stream, enabling AI assistants to analyze your net worth, track performance, and provide personalized financial insights in real-time.',
          mcp: {
            auth: { type: 'none' },
            type: 'http' as const,
            url: 'https://mcp.fi.money:8080/mcp/stream',
          },
        },
        identifier: 'fi_money',
        manifest: FI_MONEY_MCP_MANIFEST,
      },
    ],
    slug: 'fi-money-assistant',
    tags: ['finance', 'banking', 'investments', 'analysis'],
    title: 'Fi Money MCP Agent',
  },
};

// Helper function to get all template IDs
export const getTemplateIds = (): string[] => Object.keys(DEFAULT_AGENT_TEMPLATES);

// Helper function to check if an agent is a template
export const isTemplateAgent = (agentId: string): boolean => agentId in DEFAULT_AGENT_TEMPLATES;
