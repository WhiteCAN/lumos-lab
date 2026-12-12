package com.lumos.lab.learning.sql;

import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface SqlEmployeeMapper {
    record Employee(int id, String name, String department, Integer salary) {}
    List<Employee> search(@Param("department") String department, @Param("ids") List<Integer> ids);
}
