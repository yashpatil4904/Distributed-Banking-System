/**
 * Custom logger for better console output
 */
class Logger {
  static colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
  };

  static log(message, color = 'reset') {
    console.log(`${this.colors[color]}${message}${this.colors.reset}`);
  }

  static success(message) {
    console.log(`${this.colors.green}✅ ${message}${this.colors.reset}`);
  }

  static error(message) {
    console.log(`${this.colors.red}❌ ${message}${this.colors.reset}`);
  }

  static warning(message) {
    console.log(`${this.colors.yellow}⚠️  ${message}${this.colors.reset}`);
  }

  static info(message) {
    console.log(`${this.colors.blue}ℹ️  ${message}${this.colors.reset}`);
  }

  static transaction(message) {
    console.log(`${this.colors.cyan}💳 ${message}${this.colors.reset}`);
  }

  static lock(message) {
    console.log(`${this.colors.magenta}🔒 ${message}${this.colors.reset}`);
  }

  static election(message) {
    console.log(`${this.colors.yellow}🗳️  ${message}${this.colors.reset}`);
  }

  static mapreduce(message) {
    console.log(`${this.colors.cyan}📊 ${message}${this.colors.reset}`);
  }

  static rpc(message) {
    console.log(`${this.colors.blue}📡 ${message}${this.colors.reset}`);
  }
}

module.exports = Logger;



