import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("tipo_servicio")
export class TipoServicio {
    @PrimaryGeneratedColumn()
    id_tipo_servicio!: number;

    @Column({ type: "varchar", length: 50 })
    nombre!: string;

    @Column({ type: "varchar", length: 200, nullable: true })
    descripcion!: string | null;
}