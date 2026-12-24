const credential = require('fs').readFileSync('/run/secrets/app/credential', 'utf8');
if (!credential || credential.trim() !== credential) throw Error('Invalid application credential');
db.getSiblingDB('blogverse').createUser({
  user: 'blogverse',
  pwd: credential,
  roles: [{role: 'readWrite', db: 'blogverse'}]
});
