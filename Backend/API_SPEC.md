# CLMS API Specification



## Base URL

Development : ` http://localhost:3000/api`
Production  : ` https://www.clms.com`


## Authentication

Login is performed by  using user credentials .On succesfull login, server send cookie named 'token' containing JWT.
* If cookie is missing, expired or invalid then API return `401 UNAUTHORIZED ` 
* If the user is authenticated but lacks permissions for the action then API return `403 FORBIDDEN`
* Logout clears cookie

## Response Shape
 
 ### Success Response
 ``` json
 {
    "success":true,
    "data":{},
    "meta":{}
 }

 ```

 * success a boolean vlaue show whether the request is succeeded
 * data an object that describes actual requestes resources 
* meta an object that describes some extra details like pagination limit etc

 ###  Error Response

 ``` json
 {
    "success":false,
    "error":{}
 }
```
 * success a boolean value that show whether request failed
 * error an object  that  describes error_code and some user friendly message 


## Success Status Codes

`200` OK 
 * Successful GET,PUT/PATCH , DELETE request
`201` Created
 * Successful POST request that creates a new resource




## Error Status Codes

` VALIDATION_ERROR` 400
 * 400 HTTP Status shows validation error that describes client send invalid or incomplete data (e.g. required field is missing , typo mistake etc)


`UNAUTHORIZED` 401
* 401 HTTP Status shows that request is missing a valid authentication token maybe the token is invalid or expired even that  user is not logged in

`FORBIDDEN` 403
* 403 HTTP Status shows that user is authenticated(login) but does not have permission to perform this action

`NOT_FOUND` 404
* 404 HTTP Status shows that requested resource does not exist 

`CONFLICT` 409
* 409 HTTP Status shows that request conflicts with an existing resource (e.g a duplicate value in a unique field)

`SERVER_ERROR` 500
* 500 HTTP Status shows an unexpected error occurs on server side ,unrelated to client request


## Pagination, Filtering
These rules apply  to any endpoints that return list of (contracts,vendors,License,users,auditlogs etc)

** Syntax **

GET /{resource}?page=1&limit=20&{filterfield}={value}

** Example **

* GET /contracts?page=1&limit=20&status=Active
* GET /users?page=1&limit=20&roleId=1

### Pagination

`page` 1
* Page Number
`limit` 20
* records per page


 ### Filtering

 Every resource supports its own relevant fields:

 * In Contracts  maybe status,vendorId,department,ownerId
 * In Licenses maybe status,vendorId
 * In Users maybe roleId,isActive
 * In AuditLogs maybe userId,entityType,action




## Date Format
All dates use `ISO 8601` internationa; format:
 YYYY-MM-DDTHH:mm:ssZ
 2026-08-17T02:20:30Z


## Endpoints

### Authentication

POST  /auth/login
POST  /auth/logout


### Contracts

GET       /contracts
GET       /contracts/:id
POST      /contracts
PUT       /contracts/:id
DELETE    /contracts/:id
POST      /contracts/:id/renewals
POST      /contracts/:id/documents


### Licenses

GET       /licenses
GET       /licenses/:id
POST      /licenses
PUT       /licenses/:id
DELETE    /licenses/:id
GET       /licenses/:id/allocations
POST      /licenses/:id/allocations
DELETE    /licenses/:id/allocations/:allocationId


### Vendors

GET       /vendors
GET       /vendors/:id
POST      /vendors
PUT       /vendors/:id
DELETE    /vendors/:id


### Reminders Alert

GET       /reminders


### Reports

GET       /reports/contracts
GET       /reports/licenses
GET       /reports/expiry
GET       /reports/vendors
GET       /reports/contracts/export?format=csv
GET       /reports/licenses/export?format=csv


### Users

GET      /users
GET      /users/:id
POST     /users
PUT      /users/:id
PATCH    /users/:id/status



### Roles

GET      /roles
GET      /roles/:id
GET      /roles/:id/permissions
PUT      /roles/:id/permissions


### Audit Logs

GET      /audit-logs
GET      /audit-logs/:id



