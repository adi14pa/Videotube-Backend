class ApiResponse {
    constructor(statusCode,data,message ="Success"){
        this.statusCode = statusCode
        this.data = data 
        this.message = message 
        this.success = statusCode < 400
    }
}

export { ApiResponse }



//400 - these are http codes 

/*100-199 - informational responses
200-299 - Successful responses
300-399 - redirection messages
400-499 - Client error responses
500-599 - Server error responses*/