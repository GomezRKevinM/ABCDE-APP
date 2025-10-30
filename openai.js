const Dotenv = require('dotenv');
Dotenv.config();


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const response = openai.responses.create({
  model: "gpt-4o-mini",
  input: "Estoy usando el codigo de qucickstart de la OpenAI developer, por defecto me da el modelo 'gpt-4o-mini' este lo puedo usar fartis?",
  store: true,
});

response.then((result) => console.log(result.output_text));
