CREATE OR REPLACE FUNCTION
public.monthly_seeding(input_date date)
RETURNS TABLE(available_time TIME)
LANGUAGE plpgsql
AS $$

    DECLARE
        exception_row available_exceptions%ROWTYPE;
        time_row available_times%ROWTYPE;

BEGIN

    SELECT *
    INTO exception_row
    FROM available_exceptions 
    WHERE date = input_date ;


    IF FOUND THEN

        IF exception_row.is_available = FALSE THEN
            RETURN;   
        END IF;

        RETURN QUERY
        SELECT generate_series(
            exception_row.start_time::TIME,
            exception_row.end_time::TIME,
            '1 hour'::INTERVAL
        )::TIME;

    END IF;

    RETURN QUERY
    SELECT generate_series(
        start_time,
        end_time,
        '1 hour':: INTERVAL
    )::TIME
    FROM available_times
    WHERE day = EXTRACT(DOW FROM input_date);

END;
$$
