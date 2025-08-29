const express = require('express');
const rateLimit = require('express-rate-limit');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'error',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()],
});

const app = express();
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again later.',
});
app.use('/bfhl', limiter);

const FULL_NAME = 'Satya_prakash'; 
const BIRTH_DATE = '14062005'; 
const USER_ID = `${FULL_NAME.toLowerCase()}_${BIRTH_DATE}`;
const EMAIL = 'satya142005@gmail.com'; 
const ROLL_NUMBER = '22BCE7049'; 

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;
    if (!Array.isArray(data)) {
      throw new Error('Invalid input: data must be an array');
    }

    let evenNumbers = [];
    let oddNumbers = [];
    let alphabets = [];
    let specialCharacters = [];
    let totalSum = 0;
    let allAlphaChars = [];

    data.forEach(item => {
      for (let char of item) {
        if (/[a-zA-Z]/.test(char)) {
          allAlphaChars.push(char);
        }
      }

      if (/^\d+$/.test(item)) {
        const num = parseInt(item, 10);
        totalSum += num;
        if (num % 2 === 0) evenNumbers.push(item);
        else oddNumbers.push(item);
      } else if (/^[a-zA-Z]+$/.test(item)) {
        alphabets.push(item.toUpperCase());
      } else {
        specialCharacters.push(item);
      }
    });

    const reversedChars = allAlphaChars.reverse();
    let concatString = '';
    reversedChars.forEach((char, i) => {
      concatString += (i % 2 === 0) ? char.toUpperCase() : char.toLowerCase();
    });

    const response = {
      is_success: true,
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      even_numbers: evenNumbers,
      odd_numbers: oddNumbers,
      alphabets: alphabets,
      special_characters: specialCharacters,
      sum: totalSum.toString(),
      concat_string: concatString,
    };

    res.status(200).json(response);
  } catch (error) {
    logger.error(`Error: ${error.message}`);
    res.status(500).json({ is_success: false, error: 'Something went wrong' });
  }
});

module.exports = app;