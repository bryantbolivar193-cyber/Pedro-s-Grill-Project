import assert from "node:assert/strict";
import test from "node:test";
import type { NextFunction, Request, Response } from "express";

import {
    limitarIntentosLogin,
    registrarFalloLogin,
    registrarLoginExitoso,
    resetearLimitadorLoginParaPruebas,
} from "../src/security/login-rate-limit.js";

function createRequest(identifier: string): Request {
    return {
        ip: "127.0.0.1",
        body: { identificador: identifier },
    } as Request;
}

function createResponse(): Response & {
    statusCodeValue: number;
    retryAfter: string | undefined;
} {
    const response = {
        statusCodeValue: 200,
        retryAfter: undefined,
        setHeader(name: string, value: string) {
            if (name.toLowerCase() === "retry-after") {
                this.retryAfter = value;
            }
            return this;
        },
        status(code: number) {
            this.statusCodeValue = code;
            return this;
        },
        json() {
            return this;
        },
    };

    return response as unknown as Response & {
        statusCodeValue: number;
        retryAfter: string | undefined;
    };
}

test("login limiter rejects after five failed attempts and a success resets it", () => {
    resetearLimitadorLoginParaPruebas();
    const req = createRequest("admin");

    for (let attempt = 0; attempt < 5; attempt += 1) {
        registrarFalloLogin(req);
    }

    const res = createResponse();
    let calledNext = false;
    const next: NextFunction = () => {
        calledNext = true;
    };

    limitarIntentosLogin(req, res, next);
    assert.equal(calledNext, false);
    assert.equal(res.statusCodeValue, 429);
    assert.ok(res.retryAfter);

    registrarLoginExitoso(req);
    const resAfterSuccess = createResponse();
    limitarIntentosLogin(req, resAfterSuccess, next);
    assert.equal(calledNext, true);
    assert.equal(resAfterSuccess.statusCodeValue, 200);
});

test("login attempts are isolated by IP and identifier", () => {
    resetearLimitadorLoginParaPruebas();
    const first = createRequest("first");
    const second = createRequest("second");

    for (let attempt = 0; attempt < 5; attempt += 1) {
        registrarFalloLogin(first);
    }

    const res = createResponse();
    limitarIntentosLogin(second, res, () => {});
    assert.equal(res.statusCodeValue, 200);
});
