const express = require('express');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const winston = require('winston');


const logger = winston.createLogger({
  level: 'error',
  format: winston.format.simple(),
  transports: [new winston.transports.File({ filename: 'errors.log' })],
});

// Create app
const app = express();
app.use(bodyParser.json()); 

// Rate limiter (unique: 10 requests per minute)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests
  message: 'Too many requests, please try again later.',
});
app.use('/bfhl', limiter); // Apply to /bfhl route


const FULL_NAME = 'Satya_Prakash'; 
const BIRTH_DATE = '14062005'; 
const USER_ID = `${FULL_NAME.toLowerCase()}_${BIRTH_DATE}`;
const EMAIL = 'satya142005@gmail.com'; 
const ROLL_NUMBER = '22BCE7049'; 

// The API endpoint
app.post('/bfhl', async (req, res) => {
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
    let allAlphaChars = []; // For concat

    data.forEach(item => {
      // Collect all alpha chars
      for (let char of item) {
        if (/[a-zA-Z]/.test(char)) {
          allAlphaChars.push(char);
        }
      }

      // Classify item
      if (/^\d+$/.test(item)) { // All digits? Number
        const num = parseInt(item, 10);
        totalSum += num;
        if (num % 2 === 0) {
          evenNumbers.push(item); // As string
        } else {
          oddNumbers.push(item);
        }
      } else if (/^[a-zA-Z]+$/.test(item)) { // All letters? Alphabet
        alphabets.push(item.toUpperCase());
      } else { // Special
        specialCharacters.push(item);
      }
    });

    // Concat: Reverse, alternate case
    const reversedChars = allAlphaChars.reverse();
    let concatString = '';
    reversedChars.forEach((char, i) => {
      concatString += (i % 2 === 0) ? char.toUpperCase() : char.toLowerCase();
    });

    // Response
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
    // Log error (unique)
    logger.error(`Error: ${error.message}`);
    res.status(500).json({ is_success: false, error: 'Something went wrong' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});