export const templateSchema = {
  body: {
    type: 'object',
    required: ['name', 'language', 'content'],
    properties: {
      name: { type: 'string', minLength: 1 },
      language: { type: 'string', minLength: 1 },
      subject: { type: 'string', minLength: 1 },
      content: { type: 'string', minLength: 1 }
    },
    additionalProperties: false
  }
};
