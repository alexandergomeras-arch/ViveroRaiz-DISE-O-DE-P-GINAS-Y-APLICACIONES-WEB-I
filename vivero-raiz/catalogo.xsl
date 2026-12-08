<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8"/>
  <xsl:template match="/plantas">
    <div class="cards" role="list">
      <xsl:for-each select="planta">
        <xsl:sort select="nombre"/>
        <article class="card" role="listitem">
          <span class="tag"><xsl:value-of select="@categoria"/></span>
          <h3><xsl:value-of select="nombre"/></h3>
          <p><xsl:value-of select="descripcion"/></p>
          <p class="price">RD$ <xsl:value-of select="format-number(precio,'#,##0.00')"/></p>
        </article>
      </xsl:for-each>
    </div>
    <h2 id="tabla-titulo">Ficha de cuidados</h2>
    <div class="table-wrap">
      <table aria-labelledby="tabla-titulo">
        <caption>Cuidados y disponibilidad de cada planta (<xsl:value-of select="count(planta)"/> registros)</caption>
        <thead>
          <tr>
            <th scope="col">Planta</th><th scope="col">Luz</th><th scope="col">Riego</th>
            <th scope="col">Precio (RD$)</th><th scope="col">Stock</th>
          </tr>
        </thead>
        <tbody>
          <xsl:for-each select="planta">
            <tr>
              <th scope="row"><xsl:value-of select="nombre"/></th>
              <td><xsl:value-of select="luz"/></td>
              <td><xsl:value-of select="riego"/></td>
              <td><xsl:value-of select="format-number(precio,'#,##0.00')"/></td>
              <td>
                <xsl:if test="stock &lt; 10"><xsl:attribute name="class">low</xsl:attribute></xsl:if>
                <xsl:value-of select="stock"/>
              </td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
  </xsl:template>
</xsl:stylesheet>
