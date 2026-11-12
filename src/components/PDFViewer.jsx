import { Document, Page, Text, View, StyleSheet, PDFViewer, Font } from '@react-pdf/renderer';

Font.registerHyphenationCallback((word) => {
  return Array.from(word);
});
// Styles for each component of the PDF, such as rows and cells
const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    paddingVertical: 40,
  },

  table: {
    width: '100%',
  },
  
  title: {
    fontSize: 26,
    padding: 8,
    paddingHorizontal: 40,
  },

  text: {
    fontSize: 11,
    padding: 8,
    paddingHorizontal: 40,
  },
  
  row: {
    flexDirection: 'row',
    //borderBottomWidth: 1,
    //borderBottomColor: '#cccccc',
    minHeight: 35,
    alignItems: 'center',
  },

  cell: {
    //flex: 1,
    //padding: 8,
    fontSize: 11,
  },

  header: {
    backgroundColor: '#0099cb',
  },

  headerText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    paddingHorizontal: 40,
  },
});

const TableRow = ({ item, value }) => { //Easy way to create table rows
  return (
    <View style={styles.row}>
      <Text style={[styles.cell, { paddingLeft: 40, width: '30%', fontWeight: 'bold' }]}>
        {item}
      </Text>

      <Text style={[styles.cell, { paddingRight: 40, width: '70%' }]}>
        {value}
      </Text>
    </View>
    
  );
};

const TableHeader = ({ header }) => { //Easy way to create table headers
  return (
    <View style={[styles.row, styles.header,]} wrap={false}>
      <Text style={[styles.cell, styles.headerText]}>
        {header}
      </Text>
    </View>
  );
};

// Creates the document itself and the structure for it, with example input for now
function MyDocument() {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.table}>
          
          <View  /*Document title and basic info*/>
            <Text style={[styles.title]}>
              OSINT Tool Report
            </Text>
            <Text style={[styles.text]}>
              Requested by: Name{'\n'}{'\n'}
              Date generated: 01.01.2026{'\n'}{'\n'}
            </Text>
          </View>
          
          <TableHeader header="Domain Information"/>
          <TableRow item="Website Name" value="--"/>
          <TableRow item="Expiration Date" value="--"/>
          <TableRow item="Registration Date" value="--"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Status Code" value="--"/>
          <TableRow item="Domain Information ID" value="--"/>
          <TableRow item="Server" value="--"/>

          <TableHeader header="Latency"/>
          <TableRow item="Average Ping" value="--"/>
          <TableRow item="Report ID" value="--"/>

          <TableHeader header="SSL Certificate"/>
          <TableRow item="Serial Hex" value="--"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Match" value="--"/>
          <TableRow item="ID" value="--"/>
          <TableRow item="Not After" value="--"/>
          <TableRow item="Not Before" value="--"/>
          <TableRow item="Key Algorithm" value="--"/>
          <TableRow item="Issuer" value="--"/>

          <TableHeader header="NS Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Server" value="--"/>
          <TableRow item="TTL" value="--"/>

          <TableHeader header="Registrar Information"/>
          <TableRow item="Name" value="--"/>
          <TableRow item="IANA ID" value="--"/>
          <TableRow item="Abuse Email" value="--"/>
          <TableRow item="Abuse Phone" value="--"/>
          <TableRow item="Report ID" value="--"/>

          <TableHeader header="Subdomain"/>
          <TableRow item="IP Address" value="--"/>
          <TableRow item="Domain" value="--"/>
          <TableRow item="Report ID" value="--"/>

          <TableHeader header="MX Record"/>
          <TableRow item="Priority" value="--"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="TTL" value="--"/>
          <TableRow item="Mail Server" value="--"/>

          <TableHeader header="DKIM Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Record" value="--"/>
          <TableRow item="Selector" value="--"/>
          <TableRow item="Headers" value="--"/>
          <TableRow item="Hash" value="--"/>
          <TableRow item="Version" value="--"/>
          <TableRow item="Algorithm" value="--"/>
          <TableRow item="Signature" value="--"/>

          <TableHeader header="AAAA Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="IPv6 Address" value="--"/>
          <TableRow item="TTL" value="--"/>

          <TableHeader header="A Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="IPv4 Address" value="--"/>
          <TableRow item="TTL" value="--"/>

          <TableHeader header="SPF Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Record" value="--"/>
          <TableRow item="Fail Policy" value="--"/>
          <TableRow item="Authorized Senders" value="--"/>
          <TableRow item="Version" value="--"/>

          <TableHeader header="DMARC Record"/>
          <TableRow item="Report ID" value="--"/>
          <TableRow item="Record" value="--"/>
          <TableRow item="Version" value="--"/>
          <TableRow item="Policy" value="--"/>
          <TableRow item="Percentage" value="--"/>
          <TableRow item="RUA Report Email" value="--"/>
          <TableRow item="Forensic Reporting
          Options" value="--"/>
          <TableRow item="Subdomain Policy" value="--"/>
          <TableRow item="ASPF Tag" value="--"/>
          <TableRow item="ADKIM Tag" value="--"/>
          <TableRow item="Report Format" value="--"/>
          <TableRow item="Report Interval" value="--"/>
          
        </View>
      </Page>
    </Document>
  );
}


export default function PDFGenerator() { //contains information about the actual viewer itself
  return (
    <div className="w-full flex justify-center py-8">
      <div className="w-full max-w-[800px] h-[1170px]">
        <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
          <MyDocument />
        </PDFViewer>
      </div>
    </div>
  );
}
