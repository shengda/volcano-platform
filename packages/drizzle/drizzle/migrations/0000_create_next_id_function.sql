CREATE OR REPLACE FUNCTION int_to_crockfords_base32(input BIGINT, min_output_length INTEGER DEFAULT 1) RETURNS VARCHAR AS $$
DECLARE
  -- Using the following alphabet: https://en.wikipedia.org/wiki/Base32#Crockford%27s_Base32
  alphabet CHAR[32] := '{0, 1, 2, 3, 4, 5, 6, 7, 8, 9, A, B, C, D, E, F, G, H, J, K, M, N, P, Q, R, S, T, V, W, X, Y, Z}';
  this_char SMALLINT;
  result VARCHAR := '';
BEGIN
  WHILE input > 0 LOOP
    this_char := input % 32;
    result := CONCAT(alphabet[this_char + 1], result);
    input := (input - this_char) / 32;
  END LOOP;
  RETURN LPAD(
    result,
    GREATEST(min_output_length, LENGTH(result)),
    alphabet[1]
  );
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION get_logical_shard_id() RETURNS BIGINT AS $$
DECLARE
  logical_shard_id BIGINT;
BEGIN
  -- TODO: detect the environment instead of hardcoding
  logical_shard_id := 16213; -- shard ID encodes to FTN
  RETURN logical_shard_id;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE SEQUENCE IF NOT EXISTS id_seq START 1;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION next_id(type_prefix VARCHAR) RETURNS VARCHAR AS $$
DECLARE
  ts_millis BIGINT;
  logical_shard_id BIGINT;
  sequence_number BIGINT;
  logical_shard_id_and_sequence_number BIGINT;
  ts_section VARCHAR;
  logical_shard_id_and_sequence_number_section VARCHAR;
BEGIN
  SELECT get_logical_shard_id() INTO logical_shard_id;

  -- Note that if this function is called from a transaction, the timestamp will correspond
  -- to when the transaction was started, which a behaviour we desire. If we did not - we
  -- could use the CLOCK_TIMESTAMP() function instead. The integer will grow beyond the 45 bit
  -- block size in the year 3084.
  SELECT FLOOR(EXTRACT(EPOCH FROM CURRENT_TIMESTAMP) * 1000) INTO ts_millis;

  -- We use a global counter for the 20 bit sequence number part of the ID. We transform it into
  -- a pseudo-random order using a quasi-Linear Congruential Generator whose parameters we've
  -- arbitrarily selected.
  SELECT (442537 * (NEXTVAL('id_seq') % 1048576) + 163841) % 1048576 INTO sequence_number;

  -- It's more efficient to combine these two numbers together, to do less string concatenation
  -- Bit shift the logical shard ID to come before the sequence number
  logical_shard_id_and_sequence_number = logical_shard_id << 20 | sequence_number;
  
  -- Get timestamp, logical shard ID and sequence number as strings
  ts_section = int_to_crockfords_base32(ts_millis, 9);
  logical_shard_id_and_sequence_number_section = int_to_crockfords_base32(logical_shard_id_and_sequence_number, 7);
  RETURN CONCAT(type_prefix, '_', ts_section, logical_shard_id_and_sequence_number_section);
END;
$$ LANGUAGE plpgsql;
