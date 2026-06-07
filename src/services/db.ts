import {
  RDSDataClient,
  ExecuteStatementCommand,
} from "@aws-sdk/client-rds-data";
import { config } from "../config";

const rdsClient = new RDSDataClient({ region: config.AWS_REGION });

export async function fetchCaseContext(caseId: string) {
  const sql = `SELECT c.id AS caseId, c.customer_id, c.origin, c.destination, c.departure_date, c.return_date, cust.name AS customerName, cust.email, cust.phone
    FROM cases c
    JOIN customers cust ON cust.id = c.customer_id
    WHERE c.id = :caseId`;

  const command = new ExecuteStatementCommand({
    resourceArn: config.AURORA_RESOURCE_ARN,
    secretArn: config.AURORA_SECRET_ARN,
    database: config.AURORA_DATABASE,
    sql,
    parameters: [{ name: "caseId", value: { stringValue: caseId } }],
  });

  const response = await rdsClient.send(command);
  const record = response.records?.[0];
  if (!record) return null;

  return {
    caseId,
    customerId: record[1]?.stringValue ?? "",
    origin: record[2]?.stringValue ?? "",
    destination: record[3]?.stringValue ?? "",
    departureDate: record[4]?.stringValue ?? "",
    returnDate: record[5]?.stringValue ?? "",
    customerName: record[6]?.stringValue ?? "",
    customerEmail: record[7]?.stringValue ?? "",
    customerPhone: record[8]?.stringValue ?? "",
  };
}

export async function fetchCustomerTravelHistory(customerId: string) {
  const sql = `SELECT trip_id, airline, status, notes FROM travel_history WHERE customer_id = :customerId ORDER BY created_at DESC LIMIT 10`;
  const command = new ExecuteStatementCommand({
    resourceArn: config.AURORA_RESOURCE_ARN,
    secretArn: config.AURORA_SECRET_ARN,
    database: config.AURORA_DATABASE,
    sql,
    parameters: [{ name: "customerId", value: { stringValue: customerId } }],
  });

  const response = await rdsClient.send(command);
  return (
    response.records?.map((row) => ({
      tripId: row[0].stringValue,
      airline: row[1].stringValue,
      status: row[2].stringValue,
      notes: row[3].stringValue,
    })) ?? []
  );
}
