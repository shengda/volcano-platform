CREATE OR REPLACE FUNCTION set_update_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION add_trigger_set_update_at() RETURNS EVENT_TRIGGER AS $$
DECLARE
  each_object RECORD;
  object_table_name TEXT;
BEGIN
  FOR each_object IN SELECT * FROM pg_event_trigger_ddl_commands() WHERE object_type = 'table' LOOP
      object_table_name := each_object.objid::regclass;
      IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = each_object.schema_name AND table_name = object_table_name AND column_name = 'updated_at') THEN
        EXECUTE FORMAT(
          'CREATE OR REPLACE TRIGGER on_row_update_set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE PROCEDURE set_update_at();',
          object_table_name
        );
      END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE EVENT TRIGGER on_create_table_add_trigger_on_row_update_set_updated_at ON ddl_command_end 
  WHEN tag IN ('CREATE TABLE', 'CREATE TABLE AS') 
  EXECUTE PROCEDURE add_trigger_set_update_at();
