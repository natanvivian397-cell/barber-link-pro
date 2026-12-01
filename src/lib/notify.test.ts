import { test } from "node:test";
import assert from "node:assert/strict";
import { recipientsFor, isStalePushToken, PANEL_NOTIFICATION_URL } from "./notification-rules";
test("Júnior agenda notifies Júnior and Natan", () => assert.deepEqual(recipientsFor("JUNIOR").sort(), ["juniorjosias2018@gmail.com", "natanvivian39@gmail.com"]));
test("Douglas agenda notifies Douglas and Natan", () => assert.deepEqual(recipientsFor("DOUGLAS").sort(), ["douglasmachadodigao@gmail.com", "natanvivian39@gmail.com"]));
test("accented Júnior still notifies only Júnior and Natan", () => assert.deepEqual(recipientsFor("Júnior").sort(), ["juniorjosias2018@gmail.com", "natanvivian39@gmail.com"]));
test("the notification link is the published HTTPS panel", () => assert.equal(PANEL_NOTIFICATION_URL, "https://bomjesus-bookings.lovable.app/admin"));
test("a malformed payload does not delete a working device", () => assert.equal(isStalePushToken('{"error":{"status":"INVALID_ARGUMENT"}}'), false));
test("only an explicitly unregistered device is stale", () => assert.equal(isStalePushToken('{"error":{"details":[{"errorCode":"UNREGISTERED"}]}}'), true));
