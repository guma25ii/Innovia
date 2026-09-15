using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Migrations
{
public partial class AddBookingFunctionTables : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
            migrationBuilder.Sql("""
                CREATE TABLE available_times (
                    id SERIAL PRIMARY KEY,
                    weekday INT NOT NULL,
                    start_time TIME NOT NULL,
                    end_time TIME NOT NULL
                );

                CREATE TABLE available_exceptions (
                    id SERIAL PRIMARY KEY,
                    date DATE NOT NULL,
                    is_available BOOLEAN NOT NULL,
                    start_time TIME,
                    end_time TIME
                );

                CREATE OR REPLACE FUNCTION monthly_seeding(input_date DATE)
                RETURNS TABLE(available_time TIME)
                LANGUAGE plpgsql
                AS $$
                BEGIN

                END;
                $$;
            """);

            migrationBuilder.Sql("""
                INSERT INTO available_times (weekday, start_time, end_time)
                VALUES
                    (1, '08:00', '18:00'),
                    (2, '08:00', '18:00'),
                    (3, '08:00', '18:00'),
                    (4, '08:00', '18:00'),
                    (5, '08:00', '18:00');
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
            migrationBuilder.Sql("""
                DROP FUNCTION IF EXISTS monthly_seeding(DATE);
                DROP TABLE IF EXISTS available_exceptions;
                DROP TABLE IF EXISTS available_times;
            """);
    }
}
}
